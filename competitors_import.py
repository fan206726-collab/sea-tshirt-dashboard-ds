# -*- coding: utf-8 -*-
"""competitors_import.py — 竞品爆款榜「CSV/XLSX 导入」连接器（路线 B）。

用法：
  * 把卖家后台 / 知虾 / FastMoss 等导出的榜单另存为 CSV 或 XLSX，
    放到仓库 data/incoming/ 下，文件名 competitors_YYYY-MM-DD.csv（或 .xlsx）。
  * auto_updater.run_update() 每次会自动 import_latest()：取文件名里日期最新的一份导入。
  * 模板：data/incoming/competitors_template.csv（不会被导入）。

字段（表头支持中英文别名，大小写/空格不敏感）：
  平台 platform        必填：Lazada / Shopee / TikTok
  国家 country         必填：泰国 / 马来西亚（或 TH / MY）
  商品标题 product      必填
  价格 price           建议保留原始展示（如 ฿159–399）
  月销 monthly_sales   展示文本；没有的话由「近30天销量」自动生成
  近30天销量 sales_30d  数字（可带逗号）
  增长率 growth_pct     数字（如 23 或 -8）
  趋势 trend           例如 📈 爆火；没有时由 growth_pct 推导
  主题 theme           例如 图案印花T恤
  商品链接 link        商品详情页 URL（推荐）
  店铺 shop
  排名 rank
  备注 note

每次导入会写一份快照 data/snapshots/competitors/<日期>.json，
未填 growth_pct 的行会按「与上一份快照的 sales_30d 差值」自动计算。
成功导入才写 meta.competitors_updated；没有文件就保持旧数据与旧日期。
"""
import csv
import datetime
import glob
import io
import json
import os
import re

UTC8 = datetime.timezone(datetime.timedelta(hours=8))

# canonical -> 可接受的表头写法（小写、去空格后匹配）
ALIASES = {
    "platform": ["平台", "platform", "站点平台"],
    "country": ["国家", "市场", "国家/地区", "country", "market", "地区"],
    "product": ["商品标题", "商品", "标题", "商品名称", "product", "product_title", "title", "name"],
    "price": ["价格", "价格带", "price", "价格(本币)"],
    "currency": ["币种", "currency"],
    "monthly_sales": ["月销", "月销文案", "月销量", "monthly_sales", "月销描述"],
    "sales_30d": ["近30天销量", "30天销量", "销量", "sales_30d", "sales30d", "月销数值", "30d_sales"],
    "growth_pct": ["增长率", "增长率(%)", "增长率%", "环比", "growth_pct", "growth", "增长"],
    "trend": ["趋势", "热销标签", "trend", "标签"],
    "theme": ["主题", "风格", "主题词", "theme", "theme_raw", "风格主题"],
    "link": ["商品链接", "链接", "商品url", "link", "product_url", "url"],
    "shop": ["店铺", "店铺名", "店铺名称", "shop", "shop_name", "商家"],
    "rank": ["排名", "rank", "名次"],
    "note": ["备注", "note", "notes", "说明"],
    "snapshot_date": ["快照日期", "日期", "date", "snapshot_date"],
}

PLATFORM_MAP = {"lazada": "Lazada", "laz": "Lazada", "shopee": "Shopee", "虾皮": "Shopee",
                "tiktok": "TikTok", "tiktokshop": "TikTok", "tiktok shop": "TikTok", "tt": "TikTok", "tik tok": "TikTok"}
COUNTRY_MAP = [("泰国", "🇹🇭 泰国"), ("th", "🇹🇭 泰国"), ("thailand", "🇹🇭 泰国"), ("ไทย", "🇹🇭 泰国"),
               ("马来西亚", "🇲🇾 马来西亚"), ("马来", "🇲🇾 马来西亚"), ("my", "🇲🇾 马来西亚"),
               ("malaysia", "🇲🇾 马来西亚"), ("大马", "🇲🇾 马来西亚")]


def _nkey(s):
    return re.sub(r"[\s_\-（）()【】\[\]]", "", str(s or "")).strip().lower()


def _header_map(headers):
    """表头 -> canonical 列名。"""
    canon = {}
    norm_alias = {}
    for k, al in ALIASES.items():
        for a in al:
            norm_alias[_nkey(a)] = k
    for h in headers:
        k = norm_alias.get(_nkey(h))
        if k and k not in canon:
            canon[k] = h
    return canon


def _read_csv(path):
    raw = open(path, "rb").read()
    for enc in ("utf-8-sig", "utf-8", "gbk", "gb18030"):
        try:
            text = raw.decode(enc)
            break
        except Exception:
            continue
    else:
        return []
    # 自动探测分隔符（逗号 / 制表符 / 分号）
    first = text.split("\n", 1)[0]
    delim = "\t" if "\t" in first else (";" if first.count(";") > first.count(",") else ",")
    rdr = csv.DictReader(io.StringIO(text), delimiter=delim)
    return list(rdr)


def _read_xlsx(path):
    try:
        import openpyxl
    except Exception:
        print("[-] 读取 .xlsx 需要 openpyxl（workflow 已 pip install openpyxl；本地请 pip install openpyxl）")
        return []
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return []
    headers = [str(x) if x is not None else "" for x in rows[0]]
    out = []
    for r in rows[1:]:
        if r is None or all(x is None for x in r):
            continue
        out.append({headers[i]: ("" if r[i] is None else str(r[i])) for i in range(min(len(headers), len(r)))})
    return out


def _num(s):
    if s is None:
        return None
    if isinstance(s, (int, float)):
        return float(s)
    t = re.sub(r"[^\d.\-]", "", str(s).replace(",", ""))
    if t in ("", "-", "."):
        return None
    try:
        return float(t)
    except Exception:
        return None


def _norm_platform(s):
    v = str(s or "").strip().lower()
    v = v.replace("_", "").replace("-", "").replace(" ", "")
    return PLATFORM_MAP.get(v) or PLATFORM_MAP.get(str(s or "").strip().lower())


def _norm_country(s):
    v = str(s or "").strip().lower()
    if "马来" in v or "malaysia" in v or v in ("my", "大马"):
        return "🇲🇾 马来西亚"
    if "泰国" in v or "thailand" in v or v == "th" or "ไทย" in v:
        return "🇹🇭 泰国"
    return None


def _norm_date(s, fallback):
    m = re.search(r"(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})", str(s or ""))
    if m:
        try:
            return datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3))).isoformat()
        except Exception:
            pass
    return fallback


def find_latest(base_dir):
    """返回 (path, snapshot_date) 或 (None, None)。只认 competitors_<日期>.(csv|xlsx)，排除模板。"""
    inc = os.path.join(base_dir, "data", "incoming")
    cands = []
    for pat in ("competitors_*.csv", "competitors_*.xlsx", "competitors_*.xlsm"):
        cands += glob.glob(os.path.join(inc, pat))
    best = None
    for p in cands:
        name = os.path.basename(p)
        if "template" in name.lower() or name.startswith("~$"):
            continue
        m = re.search(r"(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})", name)
        if not m:
            continue
        try:
            d = datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3))).isoformat()
        except Exception:
            continue
        if best is None or d >= best[1]:
            best = (p, d)
    return best if best else (None, None)


def build_records(rows, snap_date, now_str, prev_sales=None):
    """rows: list[dict] 原始行 -> 规范化记录。"""
    if not rows:
        return [], []
    hmap = _header_map(list(rows[0].keys()))
    if not hmap.get("product") and rows[0]:
        # 表头没认出来
        return [], ["表头无法识别：至少需要 平台/国家/商品标题/价格 列；实际表头=%s" % list(rows[0].keys())[:12]]
    recs, skipped = [], []
    prev_sales = prev_sales or {}
    for i, r in enumerate(rows, 1):
        def get(k):
            h = hmap.get(k)
            return (r.get(h) or "") if h else ""
        platform = _norm_platform(get("platform"))
        country = _norm_country(get("country"))
        product = str(get("product")).strip()
        if not platform or not country or not product:
            skipped.append("第%d行 平台/国家/商品标题 缺失或无法识别 (platform=%r country=%r)" % (i, get("platform"), get("country")))
            continue
        price = str(get("price")).strip()
        sales = _num(get("sales_30d"))
        monthly_text = str(get("monthly_sales")).strip()
        if not monthly_text:
            monthly_text = ("近30天销量 %s" % format(int(sales), ",")) if sales is not None else ""
        if not monthly_text:
            monthly_text = "未提供"
        growth = _num(get("growth_pct"))
        key = "%s|%s|%s" % (platform, country, product.lower())
        if growth is None and sales is not None and key in prev_sales and prev_sales[key]:
            growth = round((sales - prev_sales[key]) * 100.0 / prev_sales[key], 1)
        trend = str(get("trend")).strip()
        if not trend:
            if growth is None:
                trend = "—"
            elif growth >= 20:
                trend = "📈 上升 %+.0f%%" % growth
            elif growth <= -20:
                trend = "📉 下降 %+.0f%%" % growth
            else:
                trend = "➖ 持平 %+.0f%%" % growth if growth else "➖ 持平"
        theme = str(get("theme")).strip() or "未标注"
        rec = {
            "rank": int(_num(get("rank")) or 0) or None,
            "product": product,
            "price": price or "—",
            "monthly_sales": monthly_text,
            "sales_30d": int(sales) if sales is not None else None,
            "growth_pct": growth,
            "trend": trend,
            "link": str(get("link")).strip(),
            "theme_raw": theme,
            "theme": theme,
            "theme_cat": "graphic",
            "platform": platform,
            "country": country,
            "shop": str(get("shop")).strip(),
            "note": str(get("note")).strip(),
            "t": snap_date,
            "t_src": "snapshot",
            "win": "unknown",
            "t_note": "来自人工导入的榜单快照 %s（CSV/XLSX）" % snap_date,
            "evidence_status": "manual_import",
            "observed_at": now_str,
            "source": "csv:manual_import",
        }
        recs.append(rec)
    # rank 缺失时按平台+国家内顺序补
    seq = {}
    for rec in recs:
        k = (rec["platform"], rec["country"])
        seq[k] = seq.get(k, 0) + 1
        if not rec.get("rank"):
            rec["rank"] = seq[k]
    return recs, skipped


def import_latest(data, base_dir, now=None):
    now = now or datetime.datetime.now(UTC8)
    path, snap_date = find_latest(base_dir)
    if not path:
        meta = data.setdefault("meta", {})
        if not meta.get("competitors_updated"):
            print("[competitors_csv] 未发现 data/incoming/competitors_YYYY-MM-DD.csv(.xlsx)，保持原状")
        return False
    rows = _read_xlsx(path) if path.lower().endswith((".xlsx", ".xlsm")) else _read_csv(path)
    # 上一份快照（用于自动算增长率）
    snap_dir = os.path.join(base_dir, "data", "snapshots", "competitors")
    prev_sales = {}
    prev_files = sorted(glob.glob(os.path.join(snap_dir, "*.json")))
    if prev_files:
        try:
            prev = json.loads(io.open(prev_files[-1], encoding="utf-8").read())
            for p in prev:
                k = "%s|%s|%s" % (p.get("platform"), p.get("country"), str(p.get("product", "")).lower())
                if isinstance(p.get("sales_30d"), (int, float)):
                    prev_sales[k] = p["sales_30d"]
        except Exception as e:
            print("[competitors_csv] 上份快照读取失败:", str(e)[:80])
    recs, skipped = build_records(rows, snap_date, now.strftime("%Y-%m-%d %H:%M:%S"), prev_sales)
    for s in skipped[:8]:
        print("  [skip]", s)
    if not recs:
        print("[competitors_csv] %s 没有可导入的有效行，保持旧数据" % os.path.basename(path))
        return False
    # 写快照
    os.makedirs(snap_dir, exist_ok=True)
    with io.open(os.path.join(snap_dir, snap_date + ".json"), "w", encoding="utf-8") as f:
        f.write(json.dumps(recs, ensure_ascii=False, indent=2))
    data["competitors"] = recs
    meta = data.setdefault("meta", {})
    meta["competitors_updated"] = now.strftime("%Y-%m-%d %H:%M:%S")
    meta["competitors_source"] = os.path.basename(path)
    snm = meta.setdefault("section_notes_meta", {})
    snm["competitors"] = {"content_date": snap_date, "age_days": (now.date() - datetime.date.fromisoformat(snap_date)).days, "stale": False}
    print("[competitors_csv] 已导入 %s：%d 行（跳过 %d 行），快照 %s" % (os.path.basename(path), len(recs), len(skipped), snap_date))
    return True


# ============================ 平台爆款榜（电商三平台热销爆款榜）CSV 导入 ============================
BS_PLATFORM = {"lazada": "Lazada", "shopee": "Shopee", "tiktok": "TikTok", "tiktokshop": "TikTok"}


def import_bestsellers(data, base_dir, now=None):
    """data/incoming/bestsellers_YYYY-MM-DD.csv(.xlsx) -> data['bestsellers'] {平台:{国家:[items]}}
    成功才写 meta.bestsellers_updated；没有文件返回 False。"""
    now = now or datetime.datetime.now(UTC8)
    inc = os.path.join(base_dir, "data", "incoming")
    cands = []
    for pat in ("bestsellers_*.csv", "bestsellers_*.xlsx"):
        cands += glob.glob(os.path.join(inc, pat))
    best = None
    for fp in cands:
        nm = os.path.basename(fp)
        if "template" in nm.lower() or nm.startswith("~$"):
            continue
        m = re.search(r"(20\d{2})[-_.]?(\d{2})[-_.]?(\d{2})", nm)
        if not m:
            continue
        try:
            d = datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3))).isoformat()
        except Exception:
            continue
        if best is None or d >= best[1]:
            best = (fp, d)
    if not best:
        print("[bestsellers_csv] 未发现 data/incoming/bestsellers_YYYY-MM-DD.csv(.xlsx)，保持原状")
        return False
    fp, snap = best
    rows = _read_xlsx(fp) if fp.lower().endswith(".xlsx") else _read_csv(fp)
    if not rows:
        return False
    hmap = _header_map(list(rows[0].keys()))
    if not hmap.get("product") and "商品" not in "".join(hmap):
        print("[bestsellers_csv] 表头无法识别:", list(rows[0].keys())[:10]); return False
    out = {"Lazada": {"🇹🇭 泰国": [], "🇲🇾 马来西亚": []}, "Shopee": {"🇹🇭 泰国": [], "🇲🇾 马来西亚": []}, "TikTok": {"🇹🇭 泰国": [], "🇲🇾 马来西亚": []}}
    cnt = 0
    for i, r in enumerate(rows, 1):
        def g(*keys):
            for k in keys:
                h = hmap.get(k)
                if h and r.get(h) not in (None, ""):
                    return str(r.get(h)).strip()
            return ""
        plat = BS_PLATFORM.get(g("platform").replace(" ", "").lower()) or _norm_platform(g("platform"))
        ctry = _norm_country(g("country"))
        title = g("product", "title")
        if not plat or not ctry or not title:
            continue
        f = float(_num(g("sales_30d")) or 0)
        trend = g("trend") or "—"
        item = {"product": title, "cn": g("cn") or title, "price": g("price") or "—", "signal": g("signal") or "CSV 导入快照",
                "type": g("type") or "热门款", "theme": g("theme") or "未标注", "theme_cat": g("theme") or "未标注",
                "selling_points": g("selling_points"), "target_audience": g("target_audience"), "fabric": g("fabric") or "—", "fit": g("fit") or "—",
                "print_process": g("print_process") or "—", "life_cycle": g("life_cycle") or "—", "compliance_level": g("compliance_level") or "—",
                "price_anchor": g("price_anchor") or g("price") or "—", "trend": trend, "rank": int(_num(g("rank")) or i),
                "t": snap, "t_src": "snapshot", "win": "unknown", "t_note": "人工导入的榜单快照 %s（CSV/XLSX）" % snap,
                "evidence_status": "manual_import", "snapshot_date": snap, "print_element": g("print_element"), "link": g("link"), "observed_at": now.strftime("%Y-%m-%d %H:%M:%S")}
        out[plat][ctry].append(item); cnt += 1
    if not cnt:
        print("[bestsellers_csv] 无有效行，保持旧数据"); return False
    for plat in out:
        for c in out[plat]:
            out[plat][c].sort(key=lambda x: x.get("rank") or 999)
    data["bestsellers"] = out
    meta = data.setdefault("meta", {})
    meta["bestsellers_updated"] = now.strftime("%Y-%m-%d %H:%M:%S")
    meta["bestsellers_source"] = os.path.basename(fp)
    snm = meta.setdefault("section_notes_meta", {})
    snm["bestsellers"] = {"content_date": snap, "age_days": (now.date() - datetime.date.fromisoformat(snap)).days, "stale": False}
    os.makedirs(os.path.join(base_dir, "data", "snapshots", "bestsellers"), exist_ok=True)
    io.open(os.path.join(base_dir, "data", "snapshots", "bestsellers", snap + ".json"), "w", encoding="utf-8").write(json.dumps(out, ensure_ascii=False, indent=1))
    print("[bestsellers_csv] 已导入 %s：%d 行，快照 %s" % (os.path.basename(fp), cnt, snap))
    return True
