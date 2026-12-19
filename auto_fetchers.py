# -*- coding: utf-8 -*-
"""auto_fetchers.py — 补齐「以前只人工跑过一次、之后永不更新」的板块的公开源抓取器。

原则：
  * 只从公开、免登录的端点抓取；每条数据带自己的抓取时间。
  * 成功才改写数据与时间戳；失败保持旧数据不动，由 freshness.py 如实标 stale。
  * 不把新闻/媒体转述包装成「官方榜」；不写「100% 核验」之类无法证明的结论。

覆盖：
  live_trends        9 个市场 Google Trends 实时飙升（复用 live_engine.fetch_google_trends_rss）
  x_trends           getdaytrends 泰/马（复用 live_engine.fetch_getdaytrends）
  wiki_terms         48 个节庆/文化词条 30 天维基浏览量（Wikimedia REST pageviews）
  ip_hotspots        IP 的维基 30 天浏览量 + Google News 报道数
  content_live       Spotify 泰/马日榜、YouTube 全球音乐视频榜（kworb）、TikTok 热门音频（tokchart）
  entertainment_pulse 北美周末票房（The Numbers）、Steam 热门（SteamCharts）、当季动画（AniList GraphQL）、
                      泰马娱乐/演唱会/游戏/动漫新闻流（Google News RSS）
  netflix_top10      尝试抓 Tudum；页面为纯前端渲染时抓不到，保留旧数据并如实标 stale
"""
import datetime
import html as htmlmod
import json
import re
import time
import urllib.parse
import urllib.request

UTC8 = datetime.timezone(datetime.timedelta(hours=8))
UA_BROWSER = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
              "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36")
UA_WIKI = ("TshirtDashboardBot/1.0 (https://github.com/fan206726-collab/"
           "sea-tshirt-dashboard-ds; fan206726@gmail.com) python-urllib")


def _now():
    return datetime.datetime.now(UTC8)


def _stamp(now):
    return now.strftime("%Y-%m-%d %H:%M:%S")


def _get(url, timeout=15, ua=UA_BROWSER, tries=2):
    last = None
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": ua,
                "Accept-Language": "en-US,en;q=0.9,th;q=0.8,ms;q=0.7"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:
            last = e
            time.sleep(0.6 * (k + 1))
    print("  [-] GET fail %s : %s" % (url[:80], str(last)[:70]))
    return None


def _clean(frag):
    return re.sub(r"\s+", " ", htmlmod.unescape(re.sub(r"(?s)<[^>]+>", " ", frag))).strip()


# --------------------------------------------------------------------------- live_trends 9 geos
GEO9 = ["TH", "MY", "SG", "ID", "PH", "US", "GB", "JP", "KR"]


GLOBAL_GEOS = [("US", "🇺🇸 美国"), ("GB", "🇬🇧 英国"), ("JP", "🇯🇵 日本"), ("KR", "🇰🇷 韩国"),
               ("SG", "🇸🇬 新加坡"), ("ID", "🇮🇩 印尼"), ("PH", "🇵🇭 菲律宾")]


def _trend_row(geo, x, idx, now, label):
    title = str(x.get("title", "")).strip()
    traffic = str(x.get("traffic", "")).strip()
    nt = str(x.get("news_title", "") or "").strip()
    return {
        "rank": idx, "title": title, "traffic": traffic, "market": label,
        "date": now.strftime("%Y-%m-%d"), "url": x.get("search_url") or x.get("url", ""),
        "ai_summary": "🤖 AI实时解读：[%s] 今日热搜词「%s」（搜索量 %s）。%s" % (
            label, title, traffic, ("关联新闻：" + nt[:45]) if nt else "当地社媒高讨论度事件")
            + "如涉及明星/赛事/IP切勿直接搬运肖像，可提炼幽默文案或周边概念做合规二创T恤。",
    }


def refresh_live_trends(data, now):
    import live_engine
    lt = data.setdefault("live_trends", {})
    ok, fail, fetched = 0, [], {}
    for geo in GEO9:
        items = live_engine.fetch_google_trends_rss(geo, 10)
        if not items:
            fail.append(geo)
            continue
        fetched[geo] = items
        lt[geo] = [{
            "rank": i + 1,
            "title": x.get("title", ""),
            "traffic": x.get("traffic", ""),
            "url": x.get("search_url") or x.get("url", ""),
            "t": now.strftime("%Y-%m-%d"),
            "fetched_at": _stamp(now),
        } for i, x in enumerate(items[:10])]
        ok += 1
    if ok:
        data.setdefault("meta", {})["live_trends_updated"] = _stamp(now)
    if fail:
        print("[auto_fetch] live_trends 失败市场:", ",".join(fail))

    # 此时此刻实时飙升榜：泰国 / 马来西亚 / 全球 三栏分开，全球栏=其余 7 个市场聚合去重并标注来源市场
    lrt = {}
    for geo, key, label in (("TH", "th", "🇹🇭 泰国实时飙升"), ("MY", "my", "🇲🇾 马来西亚实时飙升")):
        if fetched.get(geo):
            lrt[key] = [_trend_row(geo, x, i + 1, now, label) for i, x in enumerate(fetched[geo][:10])]
    seen, glob = set(), []
    for geo, glabel in GLOBAL_GEOS:
        for x in fetched.get(geo, [])[:10]:
            t = str(x.get("title", "")).strip()
            k = re.sub(r"[^0-9a-z\u0e00-\u0e7f\u4e00-\u9fff]+", "", t.lower())
            if not t or not k or k in seen:
                continue
            seen.add(k)
            glob.append(_trend_row(geo, x, 0, now, glabel))
    glob = glob[:15]
    for i, g in enumerate(glob, 1):
        g["rank"] = i
    if glob or lrt.get("th") or lrt.get("my"):
        lrt["updated_at"] = now.strftime("%Y-%m-%d %H:%M:%S") + " UTC+8"
        lrt["global"] = glob
        _used = [glabel for geo, glabel in GLOBAL_GEOS if fetched.get(geo)]
        lrt["global_note"] = ("全球栏 = 本次成功抓取的非泰马市场（" + "、".join(_used) + "）实时飙升，按标题去重后取前 " + str(len(glob))
                              + " 条；每条前的国旗标签为来源市场。未抓取成功的市场不参与，不与泰国/马来西亚两栏混排。") if _used else "全球栏：本轮非泰马市场抓取失败，暂无数据。"
        data["live_realtime_trends"] = lrt
    print("[auto_fetch] live_realtime_trends: TH=%d MY=%d GLOBAL=%d" % (
        len(lrt.get("th") or []), len(lrt.get("my") or []), len(glob)))
    return ok, fail


# --------------------------------------------------------------------------- x_trends
def refresh_x_trends(data, now):
    import live_engine
    xt = data.setdefault("x_trends", {})
    ok = 0
    for slug, lbl, gl, key in (("thailand", "🇹🇭 泰国", "th", "TH"),
                               ("malaysia", "🇲🇾 马来", "my", "MY")):
        items = live_engine.fetch_getdaytrends(slug, lbl, gl, 13)
        if not items:
            continue
        xt[key] = [{
            "rank": i + 1,
            "tag": x.get("title", ""),
            "source": "getdaytrends 实时抓取",
            "url": x.get("link") or x.get("url", ""),
            "fetched_at": _stamp(now),
            "t": now.strftime("%Y-%m-%d"),
            "win": "day",
            "t_src": "live",
        } for i, x in enumerate(items[:10])]
        ok += 1
    if ok:
        data.setdefault("meta", {})["x_trends_updated"] = _stamp(now)
    return ok


# --------------------------------------------------------------------------- Wikimedia pageviews
def _pageviews(lang, title, start, end):
    url = ("https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/"
           "%s.wikipedia/all-access/user/%s/daily/%s/%s" % (
               lang, urllib.parse.quote(title, safe=""), start, end))
    b = _get(url, timeout=15, ua=UA_WIKI, tries=2)
    if not b:
        return None
    try:
        j = json.loads(b.decode("utf-8"))
        return sum(int(it.get("views", 0)) for it in j.get("items", []))
    except Exception:
        return None


def refresh_wiki_terms(data, now):
    wt = data.get("wiki_terms") or {}
    end = now.date() - datetime.timedelta(days=1)      # 维基页面浏览数据 T+1
    start = end - datetime.timedelta(days=29)
    s0, e0 = start.strftime("%Y%m%d"), end.strftime("%Y%m%d")
    ok = fail = 0
    for key, v in wt.items():
        if not isinstance(v, dict):
            continue
        title = v.get("wiki_title")
        lang = v.get("wiki_lang") or "en"
        if not title:
            fail += 1
            continue
        views = _pageviews(lang, title, s0, e0)
        time.sleep(0.12)
        if views is None:
            # 条目标题可能写错/改了名：用维基搜索 API 找正确标题后重试一次
            try:
                su = ("https://%s.wikipedia.org/w/api.php?action=query&list=search&srsearch=%s"
                      "&format=json&srlimit=1" % (lang, urllib.parse.quote(title)))
                sb = _get(su, timeout=12, ua=UA_WIKI)
                if sb:
                    sj = json.loads(sb.decode("utf-8"))
                    hits = (sj.get("query") or {}).get("search") or []
                    if hits:
                        alt = hits[0]["title"]
                        views = _pageviews(lang, alt.replace(" ", "_"), s0, e0)
                        if views is not None:
                            v["wiki_title_resolved"] = alt
            except Exception:
                pass
        if views is None:
            fail += 1
            continue
        v["views_30d"] = views
        v["views_30d_asof"] = end.isoformat()
        v["views_source"] = "Wikimedia pageviews API (daily, 30d)"
        ok += 1
    if ok:
        data.setdefault("meta", {})["wiki_terms_updated"] = _stamp(now)
    print("[auto_fetch] wiki_terms ok=%d fail=%d" % (ok, fail))
    return ok, fail


def refresh_ip_hotspots(data, now):
    import live_engine
    hs = data.get("ip_hotspots") or []
    end = now.date() - datetime.timedelta(days=1)
    start = end - datetime.timedelta(days=29)
    s0, e0 = start.strftime("%Y%m%d"), end.strftime("%Y%m%d")
    ok = 0
    for it in hs:
        if not isinstance(it, dict):
            continue
        name = str(it.get("name", "")).strip()
        title = it.get("wiki_title")
        got = False
        if title:
            views = _pageviews("en", title, s0, e0)
            time.sleep(0.12)
            if views is not None:
                old = str(it.get("views_30d", "")).replace(",", "").strip()
                try:
                    old_n = int(float(old))
                except Exception:
                    old_n = None
                it["views_prev"] = it.get("views_30d")
                it["views_30d"] = views
                it["views_30d_asof"] = end.isoformat()
                if old_n and old_n > 0:
                    it["growth"] = "%+d%%" % round((views - old_n) * 100.0 / old_n)
                got = True
        if name:
            q = urllib.parse.quote(name + " (Netflix OR concert OR tour OR trend OR toy OR movie)")
            news = live_engine.fetch_google_news_rss(
                "https://news.google.com/rss/search?q=" + q + "&hl=en&gl=US&ceid=US:en",
                "Google News", "全球", 15)
            if news:
                it["news_7d"] = "%d 篇" % len(news)
                got = True
        if got:
            it["fetched_at"] = _stamp(now)
            ok += 1
    if ok:
        data.setdefault("meta", {})["ip_hotspots_updated"] = _stamp(now)
    print("[auto_fetch] ip_hotspots ok=%d / %d" % (ok, len(hs)))
    return ok, len(hs)


# --------------------------------------------------------------------------- content_live
def _kworb_spotify(html):
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(tds) < 8:
            continue
        rk = _clean(tds[0])
        if not rk.isdigit():
            continue
        rows.append({"rank": int(rk), "trend": _clean(tds[1]), "title": _clean(tds[2]),
                     "streams": _clean(tds[6]), "change": _clean(tds[7])})
        if len(rows) >= 50:
            break
    return rows


def _kworb_youtube(html):
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(tds) < 5:
            continue
        rk = _clean(tds[0])
        if not rk.isdigit():
            continue
        rows.append({"rank": int(rk), "trend": _clean(tds[1]), "title": _clean(tds[2]),
                     "views": _clean(tds[3]), "likes": _clean(tds[4])})
        if len(rows) >= 20:
            break
    return rows


def _tokchart(html):
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(tds) < 7:
            continue
        rk = _clean(tds[0])
        if not rk.isdigit():
            continue
        rows.append({"rank": int(rk), "audio": _clean(tds[1]), "videos_per_day": _clean(tds[2]),
                     "kind": _clean(tds[4]), "song": _clean(tds[5]), "total_videos": _clean(tds[6])})
        if len(rows) >= 20:
            break
    return rows


def refresh_content_live(data, now):
    cl = data.get("content_live")
    if not isinstance(cl, dict):
        return 0, 4
    jobs = [
        ("spotify_th", "https://kworb.net/spotify/country/th_daily.html", _kworb_spotify),
        ("spotify_my", "https://kworb.net/spotify/country/my_daily.html", _kworb_spotify),
        ("youtube_music", "https://kworb.net/youtube/", _kworb_youtube),
        ("tiktok_audio", "https://tokchart.com/", _tokchart),
    ]
    ok = 0
    for key, url, parser in jobs:
        blk = cl.get(key)
        if not isinstance(blk, dict):
            continue
        b = _get(url, timeout=15)
        if not b:
            continue
        rows = parser(b.decode("utf-8", "ignore"))
        if not rows:
            print("[auto_fetch] content_live.%s 解析到 0 行，保留旧数据" % key)
            continue
        blk["rows"] = rows
        blk["fetched_at"] = _stamp(now)
        blk["t"] = now.strftime("%Y-%m-%d")
        blk["stale"] = False
        ok += 1
        time.sleep(0.15)
    # 只有 4 个子榜全部刷新才算整块新鲜；否则不写总时间戳，让 freshness 如实标 stale
    if ok == len(jobs):
        data.setdefault("meta", {})["content_live_updated"] = _stamp(now)
    print("[auto_fetch] content_live ok=%d / %d" % (ok, len(jobs)))
    return ok, len(jobs)


# --------------------------------------------------------------------------- entertainment_pulse
def _parse_numbers(html):
    rows = []
    m = re.search(r"<table[^>]*chart-desktop.*?</table>", html, re.S)
    if not m:
        return rows
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", m.group(0), re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(tds) < 7:
            continue
        rk = _clean(tds[0])
        if not rk.isdigit():
            continue
        rows.append({"rank": int(rk), "previous_rank": _clean(tds[1]), "title": _clean(tds[2]),
                     "weekend_gross": _clean(tds[3]), "weekly_change": _clean(tds[4]),
                     "theaters": _clean(tds[5])})
        if len(rows) >= 10:
            break
    return rows


def _parse_steam(html):
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S):
        tds = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if len(tds) < 6:
            continue
        rk = _clean(tds[0]).rstrip(".")
        if not rk.isdigit():
            continue
        href = re.search(r'href="(/app/\d+)"', tds[1])
        rows.append({"rank": int(rk), "title": _clean(tds[1]), "current_players": _clean(tds[2]),
                     "peak_players": _clean(tds[4]), "hours_played_30d": _clean(tds[5]),
                     "url": "https://steamcharts.com" + href.group(1) if href else ""})
        if len(rows) >= 20:
            break
    return rows


def _anilist(now):
    q = {"query": "query{Page(page:1,perPage:20){media(type:ANIME,sort:TRENDING_DESC,status:RELEASING){"
                  "title{romaji native} format seasonYear popularity nextAiringEpisode{episode airingAt}}}}"}
    req = urllib.request.Request("https://graphql.anilist.co",
                                 data=json.dumps(q).encode("utf-8"),
                                 headers={"Content-Type": "application/json",
                                          "User-Agent": UA_BROWSER, "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            j = json.loads(r.read().decode("utf-8"))
    except Exception as e:
        print("  [-] anilist fail:", str(e)[:80])
        return []
    rows = []
    for i, m in enumerate(((j.get("data") or {}).get("Page") or {}).get("media") or [], 1):
        na = m.get("nextAiringEpisode") or {}
        air = ""
        if na.get("airingAt"):
            try:
                air = datetime.datetime.fromtimestamp(na["airingAt"], UTC8).strftime("%Y-%m-%d %H:%M")
            except Exception:
                air = ""
        t = m.get("title") or {}
        rows.append({"rank": i, "title": t.get("romaji", ""), "native_title": t.get("native", ""),
                     "format": m.get("format", ""), "season_year": m.get("seasonYear"),
                     "popularity": m.get("popularity"), "next_episode": na.get("episode", ""),
                     "next_airing": air})
    return rows


def refresh_entertainment_pulse(data, now):
    ep = data.get("entertainment_pulse")
    if not isinstance(ep, dict):
        return 0, 5
    ok = 0
    total = 4

    blk = ep.get("movies")
    if isinstance(blk, dict):
        b = _get("https://www.the-numbers.com/weekend-box-office-chart", timeout=20)
        rows = _parse_numbers(b.decode("utf-8", "ignore")) if b else []
        if rows:
            blk["rows"] = rows
            blk["fetched_at"] = _stamp(now)
            blk["t"] = now.strftime("%Y-%m-%d")
            blk["stale"] = False
            ok += 1

    blk = ep.get("games")
    if isinstance(blk, dict):
        b = _get("https://steamcharts.com/top", timeout=20)
        rows = _parse_steam(b.decode("utf-8", "ignore")) if b else []
        if rows:
            blk["rows"] = rows
            blk["fetched_at"] = _stamp(now)
            blk["t"] = now.strftime("%Y-%m-%d")
            blk["stale"] = False
            ok += 1

    blk = ep.get("anime")
    if isinstance(blk, dict):
        rows = _anilist(now)
        if rows:
            blk["rows"] = rows
            blk["fetched_at"] = _stamp(now)
            blk["t"] = now.strftime("%Y-%m-%d")
            blk["stale"] = False
            ok += 1

    # 新闻流：8 条 Google News RSS 查询，刷新 news_sources 与其聚合块
    ns = ep.get("news_sources")
    if isinstance(ns, dict):
        import live_engine
        fetched = {}
        for k, src in ns.items():
            if not isinstance(src, dict) or not src.get("url"):
                continue
            items = live_engine.fetch_google_news_rss(src["url"], src.get("label", k), "泰国/马来", 8)
            if items:
                rows = [{"title": it.get("title", ""), "url": it.get("url", ""),
                         "source": it.get("source", ""), "published": it.get("published", "")}
                        for it in items[:8]]
                fetched[k] = rows
                src["rows"] = rows
                src["fetched_at"] = _stamp(now)
                src["stale"] = False
                time.sleep(0.25)
        if len(fetched) >= 6:
            def _combine(keys):
                out, seen = [], set()
                for kk in keys:
                    for r in fetched.get(kk, []):
                        if r["title"] and r["title"] not in seen:
                            seen.add(r["title"])
                            out.append(r)
                return out[:16]
            for key, keys in (("concerts_th", ["concert_th_local", "concert_th_en"]),
                              ("concerts_my", ["concert_my_local", "concert_my_en"]),
                              ("hotspots", ["ent_th", "ent_my", "games_sea", "anime_sea"])):
                blk = ep.get(key)
                if isinstance(blk, dict):
                    rows = _combine(keys)
                    if rows:
                        blk["rows"] = rows
                        blk["fetched_at"] = _stamp(now)
                        blk["stale"] = False
            ok += 1

    ep["updated"] = ep.get("updated") or ""
    if ok == total:
        data.setdefault("meta", {})["entertainment_pulse_updated"] = _stamp(now)
    print("[auto_fetch] entertainment_pulse 子块刷新 %d/%d" % (ok, total))
    return ok, total


# --------------------------------------------------------------------------- entertainment（娱乐档期）
CLOUDJOI = "https://www.cloudjoi.com/"
MUSIC_RE = re.compile(
    r"concert|music|festival|live\s*(in|at|house|nation)?|tour|gig|fan\s*meeting|fanmeet|fancon|"
    r"acoustic|orchestra|symphony|演唱会|音乐节|音乐会|粉丝见面会|fan meeting|"
    r"คอนเสิร์ต|คอนเสิร์ต|เฟสติวัล|ดนตรี|คอนเสิร์ต", re.I)


def _norm_title(s):
    return re.sub(r"[^0-9a-z\u0e00-\u0e7f\u4e00-\u9fff]+", "", str(s or "").lower())


def _walk_events(o, out):
    if isinstance(o, dict):
        if "starts_at" in o and "title" in o and "slug" in o:
            out.append(o)
        for v in o.values():
            _walk_events(v, out)
    elif isinstance(o, list):
        for v in o:
            _walk_events(v, out)


def _cloudjoi_events():
    b = _get(CLOUDJOI, timeout=20)
    if not b:
        return []
    h = b.decode("utf-8", "ignore")
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', h, re.S)
    if not m:
        return []
    try:
        j = json.loads(m.group(1))
    except Exception:
        return []
    out = []
    _walk_events(j, out)
    return out


def refresh_entertainment(data, now):
    """统一字段 → 归档已结束 → 从 CloudJoi 公开活动页补/校当日后的演出。"""
    meta = data.setdefault("meta", {})
    ent = data.get("entertainment") or []
    old_obs = str(meta.get("entertainment_updated") or "")
    for e in ent:
        if not isinstance(e, dict):
            continue
        if not e.get("date_kind"):
            e["date_kind"] = "event_date" if re.match(r"^\d{4}-\d{1,2}-\d{1,2}", str(e.get("date") or "")) else "text"
        if not e.get("evidence_status"):
            e["evidence_status"] = "reported"      # 旧条目来自媒体/人工整理，不是官方确认
        if not e.get("observed_at"):
            e["observed_at"] = old_obs
    today = now.date().isoformat()
    keep, arch = [], list(data.get("entertainment_archive") or [])
    old_arch_len = len(arch)
    for e in ent:
        if not isinstance(e, dict):
            continue
        m = re.match(r"(\d{4}-\d{1,2}-\d{1,2})", str(e.get("date") or ""))
        if m and m.group(1) < today:
            e["archived_at"] = _stamp(now)
            e["archived_reason"] = "event date passed"
            arch.append(e)
        else:
            keep.append(e)
    data["entertainment_archive"] = arch
    try:
        events = _cloudjoi_events()
    except Exception as e:
        print("[auto_fetch] cloudjoi fail", str(e)[:80])
        events = []
    existing = {_norm_title(e.get("name")): e for e in keep}
    added = upd = 0
    for ev in events:
        title = str(ev.get("title") or "").strip()
        starts = str(ev.get("starts_at") or "")[:10]
        if not title or not re.match(r"^\d{4}-\d{2}-\d{2}$", starts) or starts < today:
            continue
        cats = " ".join([str(x) for x in (ev.get("categories") or [])] + [str(x) for x in (ev.get("genres") or [])])
        blob = title + " " + cats
        if not MUSIC_RE.search(blob):
            continue  # 戏剧/工作坊/喜剧等非演出类不纳入本模块
        if re.search(r"theatre|theater|drama| comedy", cats, re.I) and not re.search(r"concert|演唱会|คอนเสิร์ต|festival|音乐节", blob, re.I):
            continue  # 纯戏剧/喜剧不当作演唱会
        if re.search(r"concert|演唱会|คอนเสิร์ต", blob, re.I):
            typ = "演唱会"
        elif re.search(r"festival|音乐节|fest", blob, re.I):
            typ = "音乐节"
        elif re.search(r"fan\s*meeting|fanmeet|fancon|粉丝见面会|见面会", blob, re.I):
            typ = "粉丝见面会"
        else:
            typ = "演唱会"
        venues = ev.get("venues") or []
        vname = " / ".join(str(v.get("name")) for v in venues if isinstance(v, dict) and v.get("name"))[:60]
        cur = str(ev.get("currency") or "").upper()
        tz = str(ev.get("timezone") or "")
        where = title + " " + vname + " " + cats
        if cur == "THB" or "Bangkok" in tz or re.search(r"bangkok|thailand|ไทย|chiang mai|phuket|pattaya|曼谷|清迈|普吉", where, re.I):
            site = "泰国站"
        elif cur == "MYR" or "Kuala_Lumpur" in tz or re.search(r"kuala lumpur|malaysia|johor|penang|新山|吉隆坡|槟城", where, re.I):
            site = "马来西亚站"
        else:
            site = "其他"
        url = "https://www.cloudjoi.com/shows/" + str(ev.get("slug") or "")
        key = _norm_title(title)
        rec = existing.get(key)
        if rec:
            rec["date"] = starts
            rec["official_url"] = url
            rec["evidence_status"] = "official"
            rec["observed_at"] = _stamp(now)
            rec["source"] = "CloudJoi（票务公开页）"
            upd += 1
        else:
            n = {"date": starts, "type": typ, "name": title, "location": vname or "—", "site": site,
                 "source": "CloudJoi（票务公开页）", "source_url": url, "official_url": url, "url": url,
                 "opportunity": "结合演出主题做应援/氛围款（避免艺人肖像与官方 Logo）",
                 "ai_summary": "CloudJoi 公开活动页：" + title + "，开始 " + starts + ("，" + vname if vname else ""),
                 "evidence_status": "official", "date_kind": "event_date", "observed_at": _stamp(now)}
            keep.append(n)
            existing[key] = n
            added += 1

    def _k(e):
        m = re.match(r"(\d{4}-\d{1,2}-\d{1,2})", str(e.get("date") or ""))
        return (0, m.group(1)) if m else (1, "9999")

    keep.sort(key=_k)
    data["entertainment"] = keep
    if events:
        meta["entertainment_updated"] = _stamp(now)
        meta["entertainment_source"] = "CloudJoi 公开活动页 + 人工基线（旧条目保持 reported）"
    print("[auto_fetch] entertainment: cloudjoi=%d added=%d updated=%d kept=%d archived=%d"
          % (len(events), added, upd, len(keep), len(arch) - old_arch_len))
    return added, upd


# --------------------------------------------------------------------------- netflix_top10
TUDUM_PAGES = (
    ("nf_th_movies", "https://www.netflix.com/tudum/top10/thailand"),
    ("nf_th_shows", "https://www.netflix.com/tudum/top10/thailand/tv"),
    ("nf_my_movies", "https://www.netflix.com/tudum/top10/malaysia"),
    ("nf_my_shows", "https://www.netflix.com/tudum/top10/malaysia/tv"),
)


def _get_tudum(url, timeout=20):
    """Tudum 只有带浏览器式 Accept 头才返回服务端渲染的整页（否则是 SPA 空壳）。"""
    req = urllib.request.Request(url, headers={
        "User-Agent": UA_BROWSER,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read().decode("utf-8", "ignore")
    except Exception as e:
        print("  [-] tudum fail %s : %s" % (url[-30:], str(e)[:60]))
        return ""


def _parse_tudum(h):
    rows = []
    for m in re.finditer(r'<td class="title" data-uia="top10-table-row-title">(.*?)</td>\s*<td data-uia="top10-table-row-weeks">(.*?)</td>', h, re.S):
        td, weeks = m.group(1), m.group(2)
        rk = re.search(r'<span class="rank">(\d+)</span>', td)
        ti = re.search(r'<button[^>]*>(.*?)</button>', td, re.S)
        if not rk or not ti:
            continue
        rows.append({"rank": int(rk.group(1)), "title": _clean(ti.group(1)),
                     "weeks_in_top10": _clean(weeks), "views": "", "runtime": ""})
    if not rows:
        # 兜底：部分页面可能没有 weeks 列
        for m in re.finditer(r'<td class="title" data-uia="top10-table-row-title">(.*?)</td>', h, re.S):
            td = m.group(1)
            rk = re.search(r'<span class="rank">(\d+)</span>', td)
            ti = re.search(r'<button[^>]*>(.*?)</button>', td, re.S)
            if rk and ti:
                rows.append({"rank": int(rk.group(1)), "title": _clean(ti.group(1)),
                             "weeks_in_top10": "", "views": "", "runtime": ""})
    return rows


def refresh_netflix(data, now):
    nf = data.get("netflix_top10")
    if not isinstance(nf, dict):
        return 0, 4
    ok = 0
    week_end = ""
    for key, url in TUDUM_PAGES:
        blk = nf.get(key)
        if not isinstance(blk, dict):
            continue
        h = _get_tudum(url)
        if not h:
            continue
        rows = _parse_tudum(h)
        if not rows:
            print("[auto_fetch] netflix.%s 解析到 0 行" % key)
            continue
        wm = re.search(r'"weekEndDate":"(\d{4}-\d{2}-\d{2})"', h)
        if wm:
            week_end = wm.group(1)
            blk["week_end"] = week_end
        blk["rows"] = rows
        blk["fetched_at"] = _stamp(now)
        blk["t"] = now.strftime("%Y-%m-%d")
        blk["stale"] = False
        ok += 1
    if ok == len(TUDUM_PAGES):
        data.setdefault("meta", {})["netflix_updated"] = _stamp(now)
        data["meta"]["netflix_week_end"] = week_end
    print("[auto_fetch] netflix_top10 ok=%d / %d（周榜截止 %s）" % (ok, len(TUDUM_PAGES), week_end or "-"))
    return ok, len(TUDUM_PAGES)


KIND_CN = {"Drama": "剧情", "Action & Adventure": "动作冒险", "Horror": "恐怖", "Sci-Fi & Fantasy": "科幻奇幻",
           "Thriller": "惊悚", "Special Interest": "专题", "Comedy": "喜剧", "Documentary": "纪录片",
           "Animation": "动画", "Romance": "爱情", "Crime": "犯罪", "Mystery": "悬疑", "Family": "家庭",
           "Music": "音乐", "Fantasy": "奇幻", "Adventure": "冒险", "War": "战争", "Western": "西部", "History": "历史"}


def refresh_anime_film(data, now):
    """anime_film：Apple 泰马电影热榜(30) + 人工院线档期。
    · Apple 行：kind 英译中；标 date_basis=original_release（release_date 是原始上映日，不是档期）；chart_date=榜单日期；
    · 人工行：按今天重算 days_left/status；release_date 已过 → 归档到 anime_film_archive，不再显示“即将上映”；
    · 写 meta.anime_trends_checked=now（此前停在 2026-10-22，且不在 freshness 里）。"""
    af = data.get("anime_film") or []
    today = now.date()
    keep, arch = [], list(data.get("anime_film_archive") or [])
    old_arch = len(arch)
    for it in af:
        if not isinstance(it, dict):
            continue
        k = str(it.get("kind") or "")
        if k in KIND_CN and not it.get("kind_en"):
            it["kind_en"] = k
            it["kind"] = KIND_CN[k]
        if it.get("rank") is not None:
            it["date_basis"] = "original_release"
            it["chart_date"] = it.get("date") or now.strftime("%Y-%m-%d")
            it.setdefault("verified", "✓ Apple 官方实时榜")
            keep.append(it)
            continue
        rd = str(it.get("release_date") or "")[:10]
        m = re.match(r"(\d{4}-\d{2}-\d{2})", rd)
        d = None
        if m:
            try:
                d = datetime.date.fromisoformat(m.group(1))
            except Exception:
                d = None
        if d:
            dl = (d - today).days
            it["days_left"] = dl
            it["date_basis"] = "scheduled_release"
            if dl < 0:
                it["status"] = "已下映（归档）"
                it["archived_at"] = _stamp(now)
                arch.append(it)
                continue
            it["status"] = "今天上映" if dl == 0 else ("即将上映 · 倒计时 %d 天" % dl)
        it.setdefault("evidence_status", "manual")
        it.setdefault("verified", "人工整理（未复核）")
        keep.append(it)
    data["anime_film"] = keep
    data["anime_film_archive"] = arch
    data.setdefault("meta", {})["anime_trends_checked"] = _stamp(now)
    print("[auto_fetch] anime_film: kept=%d archived=%d (archived_this_run=%d)" % (len(keep), len(arch), len(arch) - old_arch))
    return len(keep)


BRAND_RE = re.compile(
    r"adidas|nike|puma|uniqlo|h&m|h&amp;m|lacoste|balenciaga|gucci|chanel|dior|zara|hm\b|arrow|levi'?s?|gap\b|"
    r"louis vuitton|lv\b|hermes|burberry|prada|fendi|versace|armani|carhartt|supreme|stone island|ralph lauren|"
    r"calvin klein|tommy hilfiger|new balance|asics|converse|vans|fila|reebok|under armour|champion|mango|bershka|"
    r"pull&bear|stradivarius|bata|crocs|skechers|decathlon|uniqlo|gymshark|nike|jordan|yeezy|balenciaga|"
    r"เสื้อ adidas|ยูนิโคล่|ไนกี้|อาดิดาส|ลาคอสต์|แบรนด์", re.I)


def refresh_live_autocomplete_filter(data, now):
    """live_autocomplete：去掉服饰品牌名/纯商标/过长过短噪音，避免给印花选品误导（品牌词不可印、也不是图案需求）。"""
    ac = data.get("live_autocomplete")
    if not isinstance(ac, dict):
        return 0
    removed = []
    for k in ("th", "my"):
        lst = ac.get(k) or []
        keep = []
        seen = set()
        for it in lst:
            if not isinstance(it, dict):
                continue
            kw = str(it.get("keyword", "")).strip()
            if not kw or len(kw) < 3 or len(kw) > 48:
                removed.append(kw); continue
            if BRAND_RE.search(kw):
                removed.append(kw); continue
            nk = re.sub(r"\s+", " ", kw.lower())
            if nk in seen:
                removed.append(kw); continue
            seen.add(nk)
            it["rank"] = len(keep) + 1
            keep.append(it)
        ac[k] = keep[:40]
    ac["filtered_out"] = len(removed)
    ac["filter_rule"] = "已剔除服饰品牌/商标词（adidas/uniqlo/h&m/nike/lacoste/balenciaga 等）与过短过长项；仅保留图案/款式/场景类长尾词"
    print("[auto_fetch] live_autocomplete filtered: TH=%d MY=%d removed=%d" % (len(ac.get("th") or []), len(ac.get("my") or []), len(removed)))
    return len(removed)


def refresh_all(data, now=None):
    now = now or _now()
    print("[auto_fetch] 开始补齐过期板块 @ %s" % _stamp(now))
    for name, fn in (("live_trends", refresh_live_trends), ("x_trends", refresh_x_trends),
                     ("netflix_top10", refresh_netflix), ("wiki_terms", refresh_wiki_terms),
                     ("ip_hotspots", refresh_ip_hotspots), ("content_live", refresh_content_live),
                     ("entertainment_pulse", refresh_entertainment_pulse), ("entertainment", refresh_entertainment), ("anime_film", refresh_anime_film)):
        try:
            fn(data, now)
        except Exception as e:
            print("[auto_fetch] %s 异常: %s" % (name, str(e)[:120]))
    try:
        refresh_live_autocomplete_filter(data, now)
    except Exception as e:
        print("[auto_fetch] autocomplete filter err", str(e)[:80])
    # x_trends：live_engine 本轮写的条目自带 fetched_at，同步 meta 时间戳
    xt = data.get("x_trends") or {}
    stamps = [it.get("fetched_at") for g in ("TH", "MY") for it in (xt.get(g) or [])
              if isinstance(it, dict) and it.get("fetched_at")]
    if stamps:
        data.setdefault("meta", {})["x_trends_updated"] = max(stamps)
    return data


if __name__ == "__main__":
    print("auto_fetchers is a library module; imported by auto_updater.run_update().")
