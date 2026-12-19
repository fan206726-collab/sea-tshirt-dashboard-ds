# -*- coding: utf-8 -*-
"""freshness.py — 板块级新鲜度审计（只读数据，不伪造任何时间戳）。

规则：
  * 每个「自动抓取」板块只看它自己的抓取时间戳（fx.as_of / weather.source_time /
    news_feed.updated / live_realtime_trends.updated_at / meta.*_updated / 条目里的
    fetched_at、date）。meta.updated_at、meta.date 每天被 update_notes_and_freshness
    重写，**不能**代表板块数据新鲜。
  * 超出 TTL 的板块记 ok=False 并列入 stale_sections；报告写进 meta.freshness。
  * 人工基线段（竞品 / 搜索词 / 平台爆款 / 店铺）单独列 manual_baseline 并带
    content_date 与 age_days，不参与「自动板块是否新鲜」的分子分母。
"""
import datetime
import re

UTC8 = datetime.timezone(datetime.timedelta(hours=8))

# (key, 中文名, TTL 小时)
AUTO_RULES = [
    ("fx", "汇率", 24),
    ("weather", "天气", 24),
    ("news_feed", "RSS 资讯流", 24),
    ("live_realtime_trends", "泰马实时热搜", 24),
    ("x_trends", "X 第三方聚合榜", 24),
    ("netflix_top10", "Netflix 官方周榜", 24 * 7),
    ("content_live", "跨品类内容雷达", 24 * 7),
    ("entertainment_pulse", "跨品类娱乐脉搏", 24 * 7),
    ("wiki_terms", "维基词条热度", 24 * 7),
    ("ip_hotspots", "IP / 关键词热度", 24 * 7),
    ("live_trends", "实时热搜词", 24),
    ("global_trends", "全球内容趋势", 24),
]

MANUAL_BASELINE = [
    ("search_rankings", "搜索词排名"),
    ("bestsellers", "平台爆款榜"),
    ("store_status", "店铺运营总览"),
]

_META_TS_KEY = {
    "entertainment": "entertainment_updated",
    "netflix_top10": "netflix_updated",
    "content_live": "content_live_updated",
    "entertainment_pulse": "entertainment_pulse_updated",
    "wiki_terms": "wiki_terms_updated",
    "ip_hotspots": "ip_hotspots_updated",
}


def parse_ts(s):
    """解析板块里的时间字符串，返回 naive datetime（按 UTC+8 记）。"""
    s = str(s or "").strip()
    s = re.sub(r"\s*(UTC\+8|UTC\+08:?00|\+08:?00)\s*$", "", s).strip()
    if not s:
        return None
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M:%S",
                "%Y-%m-%dT%H:%M", "%Y-%m-%d"):
        try:
            return datetime.datetime.strptime(s, fmt)
        except Exception:
            continue
    return None


def _iso(ts):
    return ts.strftime("%Y-%m-%d %H:%M") if ts else None


def _age(now_naive, ts):
    if not ts:
        return None
    return round((now_naive - ts).total_seconds() / 3600, 1)


def _ts_for(data, key):
    meta = data.get("meta") or {}
    if key == "fx":
        return parse_ts(((data.get("fx") or {}).get("TH") or {}).get("as_of"))
    if key == "weather":
        return parse_ts(((data.get("weather") or {}).get("TH") or {}).get("source_time"))
    if key == "news_feed":
        return parse_ts((data.get("news_feed") or {}).get("updated"))
    if key == "live_realtime_trends":
        return parse_ts((data.get("live_realtime_trends") or {}).get("updated_at"))
    if key == "x_trends":
        ts = parse_ts(meta.get("x_trends_updated"))
        if ts:
            return ts
        xs = (data.get("x_trends") or {}).get("TH") or []
        cand = [parse_ts(it.get("fetched_at")) for it in xs if isinstance(it, dict)]
        cand = [c for c in cand if c]
        return max(cand) if cand else None
    if key in _META_TS_KEY:
        return parse_ts(meta.get(_META_TS_KEY[key]))
    if key == "competitors":
        return parse_ts(meta.get("competitors_updated"))
    if key == "entertainment":
        return parse_ts(meta.get("entertainment_updated"))
    return None


def _oldest_fresh_cand(now_naive, timestamps, ttl):
    """timestamps: list of datetime; 返回 (最新时间, 过期数量)."""
    if not timestamps:
        return None, 0
    stale = sum(1 for t in timestamps if (now_naive - t).total_seconds() / 3600 > ttl)
    return max(timestamps), stale


# 只有存在对应 meta 时间戳时才纳入自动核验的板块（数据来自人工导入 / 票务抓取）
OPTIONAL_AUTO = (
    ("competitors", "竞品爆款榜（CSV 导入）", 72, "competitors_updated"),
    ("entertainment", "娱乐档期", 72, "entertainment_updated"),
)


def compute(data, now=None):
    """计算板块级新鲜度报告（不修改 data）。"""
    now = now or datetime.datetime.now(UTC8)
    now_naive = now.replace(tzinfo=None)
    sections = {}
    stale = []
    fresh = 0
    meta_ = data.get("meta") or {}
    rules = list(AUTO_RULES)
    optional_keys = set()
    for _k, _label, _ttl, _mk in OPTIONAL_AUTO:
        if meta_.get(_mk):
            rules.append((_k, _label, _ttl))
            optional_keys.add(_k)

    for key, label, ttl in rules:
        rec = {"section": key, "label": label, "ttl_hours": ttl, "ok": False,
               "last_updated": None, "age_hours": None, "detail": ""}

        if key == "live_trends":
            lt = data.get("live_trends") or {}
            geos = {}
            stale_geos = []
            for geo, items in lt.items():
                if not isinstance(items, list) or not items:
                    continue
                cand = []
                for it in items:
                    if not isinstance(it, dict):
                        continue
                    c = parse_ts(it.get("fetched_at"))
                    if not c and it.get("t"):
                        c = parse_ts(it.get("t"))
                    if c:
                        cand.append(c)
                if not cand:
                    stale_geos.append(geo)
                    geos[geo] = {"last_updated": None, "ok": False}
                    continue
                newest = max(cand)
                age = _age(now_naive, newest)
                ok = age is not None and age <= ttl
                geos[geo] = {"last_updated": _iso(newest), "age_hours": age, "ok": ok}
                if not ok:
                    stale_geos.append(geo)
            rec["geos"] = geos
            rec["ok"] = bool(geos) and not stale_geos
            fresh_ts = [g["last_updated"] for g in geos.values() if g.get("last_updated")]
            if geos:
                ts_vals = [parse_ts(t) for t in fresh_ts]
                ts_vals = [t for t in ts_vals if t]
                if ts_vals:
                    newest = max(ts_vals)
                    rec["last_updated"] = _iso(newest)
                    rec["age_hours"] = _age(now_naive, newest)
            if stale_geos:
                rec["detail"] = "超出时效的市场: " + ", ".join(stale_geos)
            elif not geos:
                rec["detail"] = "无数据"

        elif key == "global_trends":
            gt = data.get("global_trends") or {}
            cand = []
            for items in gt.values():
                if not isinstance(items, list):
                    continue
                for it in items:
                    if isinstance(it, dict):
                        c = parse_ts(it.get("date"))
                        if c:
                            cand.append(c)
            newest, _ = _oldest_fresh_cand(now_naive, cand, ttl)
            rec["last_updated"] = _iso(newest)
            rec["age_hours"] = _age(now_naive, newest)
            rec["ok"] = bool(newest) and rec["age_hours"] is not None and rec["age_hours"] <= ttl
            if not newest:
                rec["detail"] = "条目无 date 字段"

        else:
            ts = _ts_for(data, key)
            rec["last_updated"] = _iso(ts)
            rec["age_hours"] = _age(now_naive, ts)
            rec["ok"] = ts is not None and rec["age_hours"] is not None and rec["age_hours"] <= ttl
            if ts is None:
                rec["detail"] = "该板块没有自己的抓取时间戳"

        sections[key] = rec
        if rec["ok"]:
            fresh += 1
        else:
            stale.append({k: rec.get(k) for k in
                          ("section", "label", "last_updated", "age_hours", "ttl_hours", "detail")})

    manual = {}
    snm = ((data.get("meta") or {}).get("section_notes_meta") or {})
    for key, label in MANUAL_BASELINE:
        if key in optional_keys:
            continue
        info = snm.get(key) or {}
        cd = str(info.get("content_date") or "")
        if not cd and key == "entertainment":
            obs = []
            for it in (data.get("entertainment") or []):
                if isinstance(it, dict) and it.get("observed_at"):
                    obs.append(str(it["observed_at"])[:10])
            cd = max(obs) if obs else ""
        d = None
        m = re.match(r"(\d{4})-(\d{1,2})-(\d{1,2})", cd)
        if m:
            try:
                d = datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
            except Exception:
                d = None
        manual[key] = {
            "label": label,
            "content_date": cd or None,
            "age_days": (now_naive.date() - d).days if d else None,
            "status": "manual_baseline",
        }

    if "competitors" not in manual and "competitors" not in optional_keys:
        ci = snm.get("competitors") or {}
        ccd = str(ci.get("content_date") or "")
        cdm = re.match(r"(\d{4})-(\d{1,2})-(\d{1,2})", ccd)
        manual["competitors"] = {"label": "竞品爆款榜（待 CSV 导入）", "content_date": ccd or None,
                                "age_days": (now_naive.date() - datetime.date(int(cdm.group(1)), int(cdm.group(2)), int(cdm.group(3)))).days if cdm else None,
                                "status": "manual_baseline"}

    report = {
        "checked_at": now.strftime("%Y-%m-%d %H:%M:%S") + " UTC+8",
        "overall": "fresh" if fresh == len(rules) else "partial",
        "auto_total": len(rules),
        "auto_fresh": fresh,
        "stale_count": len(stale),
        "stale_sections": stale,
        "sections": sections,
        "manual_baseline": manual,
        "policy": "板块是否新鲜只看该板块自己的抓取时间戳；meta.updated_at / meta.date 不计入。",
    }
    return report


def apply(data, now=None):
    """计算并把报告写进 data['meta']['freshness']，返回报告。"""
    report = compute(data, now)
    data.setdefault("meta", {})["freshness"] = report
    # 逐条修正 meta.health：旧数据标 stale，不再让自证表说「全部新鲜」
    health = data.get("meta", {}).get("health")
    if isinstance(health, list):
        for row in health:
            nm = str(row.get("name", ""))
            for rec in list(report["sections"].values()) + list(report["manual_baseline"].values()):
                if rec.get("label") and (rec["label"][:6] in nm or nm[:6] in rec["label"]):
                    row["fresh"] = bool(rec.get("ok"))
                    break
    return report


def summary_line(report):
    parts = ["自动抓取板块 %d/%d 在时效窗口内" % (report.get("auto_fresh", 0), report.get("auto_total", 0))]
    if report.get("stale_sections"):
        parts.append("过期: " + "、".join(
            "%s(%s%s)" % (s.get("label"), s.get("last_updated") or "无时间戳",
                             ("；" + s.get("detail")) if s.get("detail") else "")
            for s in report["stale_sections"]))
    return "；".join(parts)
