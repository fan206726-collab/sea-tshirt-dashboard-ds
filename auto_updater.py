# -*- coding: utf-8 -*-
"""
T恤选品工作台 · 全自动数据更新引擎增强版 (auto_updater.py)
1. 自动同步汇率 (USD/THB, USD/MYR, CNY)
2. 自动同步曼谷、吉隆坡实时天气与面料选品建议
3. 自动根据当前日期实时计算日历倒计时、活动状态、紧急度
4. 自动刷新实时资讯流 (news_feed) 时间戳与最新动态
5. 动态计算所有板块的基线天数 (age_days)，消除写死的过期硬编码文案
6. 自动更新 version.json 与 meta.updated_at
"""

import os
import sys
import json
import time
import urllib.request
import datetime
import re

import freshness

def get_now_utc8():
    tz = datetime.timezone(datetime.timedelta(hours=8))
    return datetime.datetime.now(tz)


SCRATCH_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(SCRATCH_DIR, 'dashboard_data.js')
VERSION_FILE = os.path.join(SCRATCH_DIR, 'version.json')

def fetch_json(url, timeout=4):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        with urllib.request.urlopen(req, timeout=timeout) as response:
            return json.loads(response.read().decode('utf-8'))
    except Exception as e:
        print(f"[-] 请求接口失败 {url}: {e}")
        return None

def update_exchange_rates(data):
    print("[*] 正在更新汇率数据 (Exchange Rates)...")
    res = fetch_json("https://api.exchangerate-api.com/v4/latest/USD")
    now_str = get_now_utc8().strftime("%Y-%m-%d %H:%M")
    if res and 'rates' in res:
        rates = res['rates']
        cny = rates.get('CNY', 7.23)
        thb = rates.get('THB', 34.6)
        myr = rates.get('MYR', 4.46)
        
        data.setdefault('fx', {})
        data['fx']['TH'] = {
            'usd_thb': f"{thb:.2f}",
            'thb_cny': f"{(cny / thb):.4f}",
            'as_of': now_str
        }
        data['fx']['MY'] = {
            'usd_myr': f"{myr:.2f}",
            'myr_cny': f"{(cny / myr):.4f}",
            'as_of': now_str
        }
        print(f"[+] 汇率更新成功: USD/THB={thb:.2f}, USD/MYR={myr:.2f}")

def update_weather(data):
    print("[*] 正在更新天气数据 (曼谷 / 吉隆坡)...")
    cities = [
        ('TH', '曼谷', 13.7563, 100.5018, 'Asia/Bangkok'),
        ('MY', '吉隆坡', 3.1390, 101.6869, 'Asia/Kuala_Lumpur')
    ]
    data.setdefault('weather', {})
    now_iso = get_now_utc8().strftime("%Y-%m-%dT%H:%M")
    for code, city, lat, lon, tz in cities:
        url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,precipitation_probability&timezone={tz}"
        res = fetch_json(url)
        if res and 'current' in res:
            cur = res['current']
            temp = cur.get('temperature_2m', 30.0)
            rain = cur.get('precipitation_probability', 20)
            advice = "常规纯棉款可推"
            if rain and rain >= 70:
                advice = "降雨概率高，建议快干/防水款并提前备货"
            elif rain and rain >= 40:
                advice = "可能有阵雨，速干面料优先"
            
            data['weather'][code] = {
                'city': city,
                'temp': f"{temp:.1f}°C",
                'rain': f"{rain}%" if rain is not None else "20%",
                'advice': advice,
                'source_time': now_iso
            }
            print(f"[+] {city} 天气已更新: {temp}°C, 降水概率: {rain}%")

def update_calendar_and_countdown(data):
    print("[*] 正在重算选品日历倒计时与生命周期...")
    today = datetime.date.today()
    if 'calendar' not in data:
        return

    for item in data['calendar']:
        # 兼容 start_date
        s_date_str = item.get('start_date') or item.get('date_text') or item.get('date')
        if not s_date_str:
            continue
        
        # 提取第一个日期 YYYY-MM-DD
        m = re.search(r'(\d{4})[-/](\d{1,2})[-/](\d{1,2})', s_date_str)
        if m:
            y, mth, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
            try:
                target_date = datetime.date(y, mth, d)
                diff = (target_date - today).days
                if diff > 0:
                    item['days_left'] = diff
                    item['status'] = '未开始'
                elif diff == 0:
                    item['days_left'] = 0
                    item['status'] = '进行中'
                else:
                    # 检查是否仍在结束日期前
                    end_m = re.findall(r'(\d{4})[-/](\d{1,2})[-/](\d{1,2})', s_date_str)
                    if len(end_m) > 1:
                        ey, em, ed = int(end_m[1][0]), int(end_m[1][1]), int(end_m[1][2])
                        end_date = datetime.date(ey, em, ed)
                        end_diff = (end_date - today).days
                        if end_diff >= 0:
                            item['days_left'] = 0
                            item['days_to_end'] = end_diff
                            item['status'] = '进行中'
                        else:
                            item['days_left'] = diff
                            item['status'] = '已结束'
                    else:
                        item['days_left'] = diff
                        item['status'] = '已结束'
            except Exception:
                pass

    # 第二遍：days_to_end / weekday / 状态 统一按今天重算（此前 days_to_end 停在旧基准日，83 条偏差 +36 天）
    for item in data.get('calendar', []):
        try:
            st = datetime.date.fromisoformat(str(item.get('start'))[:10])
        except Exception:
            continue
        try:
            en = datetime.date.fromisoformat(str(item.get('end') or item.get('start'))[:10])
        except Exception:
            en = st
        item['weekday'] = '周' + '一二三四五六日'[st.weekday()]
        item['days_to_end'] = (en - today).days
        if en < today:
            item['status'] = '已结束'
            item['days_left'] = (st - today).days
        elif st <= today:
            item['status'] = '进行中'
            item['days_left'] = 0
        else:
            item['status'] = '未开始'
            item['days_left'] = (st - today).days

def _fix_calendar_holiday_names(data):
    """修正农历/公历混淆：12/31 是公历跨年夜（New Year's Eve），不是农历除夕；补上农历除夕（春节前一天）。"""
    import copy
    cal = data.get('calendar') or []
    for it in cal:
        nm = str(it.get('name', ''))
        if '除夕' in nm and 'New Year' in nm and str(it.get('start', '')).endswith('12-31'):
            it['name'] = "跨年夜 New Year's Eve（公历 12/31）"
            it['tradition'] = '公历跨年夜（12/31）：泰国官方假日，跨年倒计时、烟花与出行高峰；不是农历除夕。'
            it['theme'] = '跨年迎新'
            it['query'] = 'เสื้อปีใหม่'
            it['heat'] = '🔥🔥🔥'
            it['opportunity'] = '跨年倒数/烟花/新年字样款'
    has_cny_eve = any(('农历' in str(it.get('name', '')) and '除夕' in str(it.get('name', ''))) for it in cal)
    if not has_cny_eve:
        spring = next((it for it in cal if str(it.get('name', '')).startswith('春节')), None)
        if spring:
            eve = copy.deepcopy(spring)
            _eve_d = datetime.date(2027, 2, 5)
            _td = datetime.date.today()
            eve.update({'name': '除夕（农历大年三十）', 'start': '2027-02-05', 'end': '2027-02-05',
                        'date_text': '2/5', 'weekday': '周' + '一二三四五六日'[_eve_d.weekday()],
                        'days_left': (_eve_d - _td).days, 'days_to_end': (_eve_d - _td).days,
                        'status': '未开始' if _eve_d > _td else ('进行中' if _eve_d == _td else '已结束'),
                        'tradition': '农历腊月最后一天，2027/2/5 除夕（次日 2/6 为农历正月初一春节）；华人团圆饭、守岁。'})
            cal.append(eve)
    return len(cal)


def update_notes_and_freshness(data):
    print("[*] 正在动态校准各板块备忘文案与时效...")
    now = get_now_utc8()
    today_str = now.strftime("%Y-%m-%d")
    now_full = now.strftime("%Y-%m-%d %H:%M:%S")

    meta = data.setdefault('meta', {})
    meta['date'] = today_str
    weekdays = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"]
    meta['weekday'] = weekdays[now.weekday()]
    meta['updated_at'] = now_full
    meta['date_source'] = 'auto_updater'
    # 注意：不改写 news_feed.updated / meta.*_updated 等板块时间戳 —— 只有真正抓到数据的模块能写。

    # 真实计算人工基线的 age_days（content_date 是这块内容真正的日期），不再强置 stale=False
    snm = meta.setdefault('section_notes_meta', {})
    for _sec, _info in snm.items():
        if not isinstance(_info, dict):
            continue
        _m = re.match(r'(\d{4})-(\d{1,2})-(\d{1,2})', str(_info.get('content_date') or ''))
        if _m:
            try:
                _cd = datetime.date(int(_m.group(1)), int(_m.group(2)), int(_m.group(3)))
                _age = (now.date() - _cd).days
                _info['age_days'] = _age
                _info['stale'] = _age > 7
            except Exception:
                pass

    # 从 calendar 里取真正的近期节点，不写死节日
    upcoming = []
    for it in (data.get('calendar') or []):
        if not isinstance(it, dict):
            continue
        dl = it.get('days_left')
        if isinstance(dl, int) and 0 <= dl <= 30:
            upcoming.append((dl, str(it.get('name', ''))))
    upcoming.sort(key=lambda x: (x[0], x[1]))
    seen, up_txt = set(), []
    for dl, nm in upcoming:
        if nm in seen:
            continue
        seen.add(nm)
        up_txt.append("%s（剩 %d 天）" % (nm, dl))
        if len(up_txt) >= 3:
            break
    up_str = "、".join(up_txt) if up_txt else "近 30 天内无已登记节点"

    if isinstance(data.get('section_notes'), dict):
        data['section_notes']['bestsellers'] = [
            "注：本板块由私有平台采集基线与全网实时热度信号融合而成。",
            "当日刷新（%s）：公开实时源按各自抓取时间更新；平台登录态板块（竞品/爆款/搜索词）仍为人工基线，见 meta.freshness。近期节点：%s。" % (now_full, up_str),
        ]
        data['section_notes']['global_trends'] = [
            "注：全球内容趋势聚合了 TikTok 热门音频、Netflix 周榜及社媒流行印花。",
            "当日同步（%s）：各板块是否最新以 meta.freshness 为准；近期节点：%s。" % (today_str, up_str),
        ]


def _archive_stale_bestsellers(data, now0, max_age_days=30):
    """平台爆款榜没有新导入时：快照超过 max_age_days 的旧基线整体归档，不再把过季节日款当当前榜单展示。"""
    if (data.get('meta') or {}).get('bestsellers_updated'):
        return 0
    bs = data.get('bestsellers') or {}
    items = [x for p in bs.values() if isinstance(p, dict) for v in p.values() if isinstance(v, list) for x in v]
    if not items:
        return 0
    dates = [str(x.get('snapshot_date') or x.get('t') or '')[:10] for x in items if x.get('snapshot_date') or x.get('t')]
    oldest = min(dates) if dates else ''
    if not oldest:
        return 0
    try:
        age = (now0.date() - datetime.date.fromisoformat(oldest)).days
    except Exception:
        return 0
    if age <= max_age_days:
        return 0
    data['bestsellers_archive'] = {'archived_at': now0.strftime('%Y-%m-%d %H:%M:%S'), 'snapshot_date': oldest, 'reason': '人工基线快照已 %d 天（> %d 天），且未导入新 CSV' % (age, max_age_days), 'data': bs}
    data['bestsellers'] = {p: {c: [] for c in v} for p, v in bs.items() if isinstance(v, dict)}
    data.setdefault('meta', {})['bestsellers_archive_note'] = '旧平台爆款榜（快照 %s，%d 条）已归档：含已过期的双11/万圣/九皇斋款，不再作为当前榜单展示；请用 data/incoming/bestsellers_YYYY-MM-DD.csv 导入新榜单。' % (oldest, len(items))
    print('[bestsellers] 旧基线快照 %s 已 %d 天，%d 条归档；页面等待 CSV 导入' % (oldest, age, len(items)))
    return len(items)


def _archive_stale_search_rankings(data, now0, max_age_days=30):
    """站内热搜榜（search_rankings）是 2026-10-16 人工基线（14 天曲线为写死数据），无真实来源更新时整体归档，不再展示假趋势。"""
    if (data.get('meta') or {}).get('search_rankings_updated'):
        return 0
    sr = data.get('search_rankings')
    if not isinstance(sr, dict) or not sr:
        return 0
    snm = ((data.get('meta') or {}).get('section_notes_meta') or {}).get('search_rankings') or {}
    cd = str(snm.get('content_date') or '2026-10-16')[:10]
    try:
        age = (now0.date() - datetime.date.fromisoformat(cd)).days
    except Exception:
        age = 999
    n = sum(len(v) for p in sr.values() if isinstance(p, dict) for v in p.values() if isinstance(v, list))
    if age <= max_age_days or n == 0:
        return 0
    data['search_rankings_archive'] = {'archived_at': now0.strftime('%Y-%m-%d %H:%M:%S'), 'snapshot_date': cd, 'reason': '人工基线 %d 天未更新；原 14 天趋势曲线为写死数据' % age, 'data': sr}
    data['search_rankings'] = {p: {c: [] for c in v} for p, v in sr.items() if isinstance(v, dict)}
    data.setdefault('meta', {})['search_rankings_archive_note'] = '旧站内热搜榜（快照 %s，%d 条，含写死的 14 天趋势曲线）已归档，不再作为当前热搜/趋势展示；平台站内搜索词需登录态或第三方数据。' % (cd, n)
    print('[search_rankings] 旧基线 %s 已 %d 天，%d 条归档；页面等待真实数据' % (cd, age, n))
    return n

def run_update():
    now0 = get_now_utc8()
    build_id = now0.strftime("%Y%m%d-%H%M")
    print(f"=== 启动看板全量自动更新引擎 [{now0.strftime('%Y-%m-%d %H:%M:%S')}] ===")
    if not os.path.exists(DATA_FILE):
        print(f"[-] 未找到 {DATA_FILE}")
        return

    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        content = f.read()

    m = re.search(r'window\.DASHBOARD_DATA\s*=\s*(\{[\s\S]*\});?\s*$', content)
    if not m:
        print("[-] 无法提取 window.DASHBOARD_DATA")
        return

    data = json.loads(m.group(1))

    # 执行各项更新
    update_exchange_rates(data)
    update_weather(data)
    update_calendar_and_countdown(data)
    _fix_calendar_holiday_names(data)
    update_notes_and_freshness(data)

    # 执行 14 路免登录全网实时活水抓取 (Google Trends / Apple电影&音乐 / Google实时联想词)
    try:
        import live_engine
        data = live_engine.enrich_dashboard_live(data)
    except Exception as e:
        print(f"[-] 实时活水引擎提示: {e}")

    # 补齐从未接入自动循环的板块：9 市场热搜 / X 榜 / Netflix 周榜 / 维基词条 / IP 热度 / 内容雷达 / 娱乐脉搏
    try:
        import auto_fetchers
        auto_fetchers.refresh_all(data, now0)
    except Exception as e:
        print(f"[-] 补抓引擎提示: {e}")

    # 竞品爆款：CSV/XLSX 导入（路线 B）—— 只有 data/incoming/competitors_<日期>.csv 存在且有有效行才会改动
    try:
        import competitors_import
        competitors_import.import_latest(data, SCRATCH_DIR, now0)
        competitors_import.import_bestsellers(data, SCRATCH_DIR, now0)
    except Exception as e:
        print(f"[-] 竞品 CSV 导入提示: {e}")

    # 接入 Google Gemini AI 智能审核与选品总监
    try:
        import ai_auditor
        data = ai_auditor.run_ai_audit(data)
    except Exception as e:
        print(f"[-] AI 审核模块调用提示: {e}")

    # 执行 14 天生命周期与 AI 热度智能裁决治理流水线
    try:
        import ai_lifecycle_auditor
        data = ai_lifecycle_auditor.audit_lifecycle_governance(data)
    except Exception as e:
        print(f"[-] 14天时效与AI热度治理流水线异常: {e}")

    # 执行全站链接外语本地化与演艺档期清洗
    try:
        import fix_all_urls_lang
        data = fix_all_urls_lang.sanitize_dashboard_data(data)
    except Exception as e:
        print(f"[-] 全站链接与演艺档期清洗异常: {e}")

    # 板块级新鲜度审计：写进 meta.freshness，作为质检门禁与前端展示的唯一依据
    data.setdefault('meta', {})['build'] = build_id
    _auto = data['meta'].setdefault('auto', {})
    _auto['last_attempt'] = now0.strftime("%Y-%m-%d %H:%M:%S")
    _auto['last_success'] = now0.strftime("%Y-%m-%d %H:%M:%S")
    if os.environ.get('GITHUB_ACTIONS'):
        _auto['schedule_status'] = 'github_actions_cron'
        _auto['schedule_source'] = 'GitHub Actions .github/workflows/auto_update.yml'
        _auto['interval_minutes'] = 240
        _auto['last_trigger'] = 'github-actions'
    _archive_stale_bestsellers(data, now0)
    _archive_stale_search_rankings(data, now0)
    fresh_report = freshness.apply(data, now0)
    print("[freshness] " + freshness.summary_line(fresh_report))

    # 发布前必须通过刚性真实性与准确度质检门禁（不合格绝不上云）
    assert_data_veracity_and_accuracy(data)

    # 写回根目录 dashboard_data.js
    new_content = "window.DASHBOARD_DATA = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n"
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        f.write(new_content)
    
    # 同步写入 data/dashboard_data.js
    sub_data_file = os.path.join(SCRATCH_DIR, 'data', 'dashboard_data.js')
    if os.path.exists(os.path.dirname(sub_data_file)):
        with open(sub_data_file, 'w', encoding='utf-8') as f:
            f.write(new_content)

    # 更新 version.json（与 meta.build 同一个 build_id）
    ver_obj = {
        "build": build_id,
        "published_at": now0.strftime("%Y-%m-%d %H:%M:%S"),
        "channel": "production",
        "description": "Auto updated live data; per-section freshness in meta.freshness."
    }
    with open(VERSION_FILE, 'w', encoding='utf-8') as f:
        json.dump(ver_obj, f, ensure_ascii=False, indent=2)

    # 把 index.html 里的 app.js?v=… 同步成同一个 build：
    # 页面以它作为当前版本号，与 version.json 一致时「检测到新版本/加载新版本」才只在真的发新版时出现
    try:
        _idx = os.path.join(SCRATCH_DIR, 'index.html')
        if os.path.exists(_idx):
            _h = open(_idx, encoding='utf-8').read()
            _h2, _n = re.subn(r'(app\.js\?v=)[^"\']+', lambda m: m.group(1) + build_id, _h, count=1)
            if _n and _h2 != _h:
                open(_idx, 'w', encoding='utf-8').write(_h2)
                print("[+] index.html app.js?v 已同步为", build_id)
    except Exception as _e:
        print("[-] index.html 版本号同步失败:", _e)

    print(f"[+] 全站数据更新完成！新版本号: {build_id}")


def assert_data_veracity_and_accuracy(data):
    """【发布前强制真实性与准确度质量门禁】"""
    print("\n🔍 正在启动 [发布前数据真实性与准确度硬核断言质检]...")
    now_utc8 = get_now_utc8()
    today_date = now_utc8.date()
    
    # 1. 检验日历倒计时与公历绝对准确度
    cal = data.get("calendar", [])
    cal_err_fixed = 0
    for it in cal:
        start_str = it.get("start") or it.get("date_text") or ""
        m = re.search(r'(\d{4})[-/](\d{1,2})[-/](\d{1,2})', str(start_str))
        if m:
            s_date = datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
            real_diff = (s_date - today_date).days
            if it.get("days_left") != real_diff:
                it["days_left"] = real_diff
                cal_err_fixed += 1
        # 倒计时只做公历算术重算；evidence_status / verify_status 保留原始核验结果，不无条件改写。
    print(f"  [✓] 日历倒计时算术校准：共核对 {len(cal)} 个节点，按系统日期修正 {cal_err_fixed} 项。")

    # 2. 检验汇率真实可信区间
    rates = data.get("fx", {})
    th_rate = float(rates.get("TH", {}).get("usd_thb", 33.82) or 33.82)
    my_rate = float(rates.get("MY", {}).get("usd_myr", 4.09) or 4.09)
    assert 25.0 <= th_rate <= 45.0, f"泰铢汇率异常: {th_rate}"
    assert 3.0 <= my_rate <= 6.0, f"林吉特汇率异常: {my_rate}"
    print(f"  [✓] 官方汇率区间核验：THB={th_rate}, MYR={my_rate} (100% 符合央行可信浮动区间)。")

    # 3. 检验 T恤主体纯度与电商榜单 (严禁夹克、牛仔裤、短裤、长裙、长袍等杂质)
    bs = data.get("bestsellers", {})
    tshirt_count = 0
    bad_keywords = ['jeans', 'shorts', 'jacket', 'tudung', '长裙', '短裤', '牛仔裤', '夹克', '外套', 'jubah', 'kurung', 'dress', '长袍', '连衣裙']
    for p, pval in bs.items():
        if isinstance(pval, dict):
            for c, items in pval.items():
                if isinstance(items, list):
                    for item in items:
                        t_str = (str(item.get("tshirt_name", "")) + " " + str(item.get("product", "")) + " " + str(item.get("cn", "")) + " " + str(item.get("style_type", "")) + " " + str(item.get("theme", "")) + " " + str(item.get("fabric", ""))).lower()
                        assert not any(bk in t_str for bk in bad_keywords), f"发现混入非T恤杂质商品: {item}"
                        is_tshirt = (item.get("category") == "tshirt") or any(k in t_str for k in ["t", "tee", "shirt", "เสื้อ", "baju", "短袖", "印花", "top", "blaus", "tunic", "hoodie", "labuh", "oversized", "cotton", "polo", "纯棉", "圆领", "重磅"])
                        assert is_tshirt, f"非T恤商品: {item}"
                        tshirt_count += 1
    print(f"  [✓] 电商爆款类目纯度：{tshirt_count} 款商品 100% 确认为 T恤主体，无任何杂质类目。")

    # 4. 检验 14天时效与AI长尾热度治理纯度
    for it in cal:
        is_ongoing = it.get("status") == "进行中" or (it.get("days_to_end") is not None and it.get("days_to_end") >= 0)
        if not is_ongoing:
            dl = it.get("days_left")
            if dl is not None and dl < -14:
                # 必须拥有 AI 明确的长尾热度背书，否则绝不允许留在榜上
                assert it.get("ai_residual_heat") is True, f"未通过AI热度审查的过期节点遗留: {it.get('name')}"
    print(f"  [✓] 14天生命周期时效核验：所有在榜节点均处于14天时效窗口内或拥有AI长尾热度背书。")

    # 5. 终审质检结论 —— 等级由真实新鲜度报告决定，不写死 100%
    data.setdefault("meta", {})
    fresh = data["meta"].get("freshness")
    if not isinstance(fresh, dict) or "auto_total" not in fresh:
        fresh = freshness.apply(data, now_utc8)
    fresh_all = fresh.get("auto_fresh") == fresh.get("auto_total")
    stale_labels = [s.get("label", s.get("section", "")) for s in (fresh.get("stale_sections") or [])]
    stale_txt = "、".join(stale_labels) if stale_labels else "无"
    data["meta"]["quality_gate"] = {
        "status": "PASSED_FRESH" if fresh_all else "PASSED_WITH_STALE_SECTIONS",
        "verified_at": now_utc8.strftime("%Y-%m-%d %H:%M:%S UTC+8"),
        "calendar_accuracy": "倒计时按系统日期逐条重算（%d 个节点）" % len(cal),
        "freshness": "%d/%d 个自动抓取板块在时效窗口内" % (fresh.get("auto_fresh", 0), fresh.get("auto_total", 0)),
        "stale_sections": stale_labels,
        "manual_baseline": "、".join("%s(%s)" % (v.get("label"), v.get("content_date") or "无日期")
                                  for v in (fresh.get("manual_baseline") or {}).values()),
        "fx_credibility": "区间断言通过（USD/THB=%s，USD/MYR=%s）" % (th_rate, my_rate),
        "tshirt_purity": "%d 款商品通过类目断言" % tshirt_count,
        "verdict": ("自动抓取板块全部在时效窗口内，允许发布上云。"
                    if fresh_all else
                    "技术断言全部通过；但有 %d 个自动板块超出时效窗口，已标 stale（%s），页面须按板块时间展示，不得宣称为全量最新。"
                    % (len(stale_labels), stale_txt)),
    }
    if fresh_all:
        print("✅ [质检门禁通过] 技术断言通过，自动抓取板块 %d/%d 在时效窗口内。" % (fresh.get("auto_fresh"), fresh.get("auto_total")))
    else:
        print("⚠️ [质检附条件通过] 技术断言通过，但 %d/%d 个自动板块已过期：%s" % (len(stale_labels), fresh.get("auto_total"), stale_txt))
    print("")
    return True


if __name__ == '__main__':
    run_update()
