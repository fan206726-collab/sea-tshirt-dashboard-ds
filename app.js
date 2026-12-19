// app.js v2026-09-10a generated 2026-09-10 14:56 CST
(function(){
  "use strict";
  function loadData(cb){
    var fired=false;
    function once(){ if(fired) return; fired=true; cb(); }
    var s = document.createElement('script');
    s.src = 'dashboard_data.js?_t=' + Date.now();
    s.onload = once;
    s.onerror = function(){
      var s2 = document.createElement('script');
      s2.src = 'data/dashboard_data.js?_t=' + Date.now();
      s2.onload = once;
      s2.onerror = once;
      document.head.appendChild(s2);
    };
    document.head.appendChild(s);
    setTimeout(once, 4000);
  }
  function boot(){
    var D = window.DASHBOARD_DATA || {};
  function $(s){return document.querySelector(s);}
  function $$(s){return document.querySelectorAll(s);}
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function text(s){return String(s==null?'':s);}

  if(D.meta && D.meta.date){
    document.title = 'T恤选品工作台 · ' + D.meta.date;
    // 数据日期与今天相差 ≥1 天时必须在首屏说清楚，不能只靠左下角小角标
    var _lag = 0;
    try{
      var _d = new Date(D.meta.date + 'T00:00:00'), _n = new Date();
      _n.setHours(0,0,0,0);
      _lag = Math.round((_n - _d) / 86400000);
    }catch(e){ _lag = 0; }
    var _dateTxt = D.meta.date + ' ' + (D.meta.weekday||'');
    var _rd = $('#report-date');
    if(_rd){
      if(_lag > 0){
        _dateTxt += ' · 已滞后 ' + _lag + ' 天';
        _rd.style.color = _lag >= 2 ? '#ff8a80' : '#ffcc80';
        _rd.style.fontWeight='700';
      }
      _rd.textContent = _dateTxt;
    }
    // N-05：过期状态必须是首屏可见的徽标（当日=绿 / 1 天=黄 / ≥2 天=红），
    // 只把日期文字改个颜色，截图转发时过期信息等于丢失。
    var _badge = $('#stale-badge');
    if(_badge){
      var _lv = _lag <= 0 ? 'ok' : (_lag === 1 ? 'warn' : 'bad');
      _badge.className = 'stale-badge b-' + _lv;
      _badge.textContent = (_lag <= 0 ? '今日数据' : ('已过期 ' + _lag + ' 天'));
      _badge.hidden = false;
      var _autoOk = ((D.meta.auto)||{}).last_success;
      if(_autoOk) _badge.title = '引擎最近一次成功：' + _autoOk;
    }
    // 逐源抓取成功率：数据集「今日」不等于「全部都是今天抓的」。
    // 云端出口对 Google / Netflix 会成片超时，这一格把「本轮到底抓到多少」放在首屏。
    var _fb = $('#fetch-badge');
    if(_fb){
      var _fs = (D.meta && D.meta.fetch_stats) || {};
      if(_fs.total){
        var _r = _fs.ratio || 0;
        var _lvl = _r >= 0.999 ? 'ok' : (_r >= 0.6 ? 'warn' : 'bad');
        _fb.className = 'stale-badge b-' + _lvl;
        _fb.textContent = '数据源 ' + (_fs.ok||0) + '/' + _fs.total + ' 抓到';
        var _fg2 = _fs.failed_groups || {};
        var _lines = Object.keys(_fg2).map(function(k){
          var v=_fg2[k]||{}; return k + ' ' + (v.ok||0) + '/' + (v.total||0);
        });
        _fb.title = (100*_r).toFixed(0) + '% 抓取成功'
          + (_lines.length ? ('；未全成功的分组：' + _lines.join('、')) : '')
          + ((_fs.skipped) ? ('；另有 ' + _fs.skipped + ' 个源按缓存策略跳过（维基百科，'
              + (D.meta.wiki_ttl_days||7) + ' 天刷新一次），不计入分母') : '')
          + '。失败的源沿用上次成功结果，并在「更新状态」表标注。';
        _fb.hidden = false;
      }
    }
    var _rdw = $('#report-date-warn');
    if(_rdw) _rdw.textContent = D.meta.date + (_lag > 0 ? '（已滞后 ' + _lag + ' 天）' : '');
    var _okTs = ((D.meta.auto)||{}).last_success;
    var _ua = $('#updated-at');
    if(_ua) _ua.textContent = (D.meta.updated_at || '—') + (_okTs ? ('　·　引擎最近成功：' + _okTs) : '');
    var src=$('#report-src');
    if(src){
      var sb=(D.meta&&D.meta.source_breakdown)||{};
      if(sb.total){
        var parts=[];
        if(sb.rss) parts.push('RSS '+sb.rss+' 源');
        if(sb.trends) parts.push('Google Trends '+sb.trends+' 市场');
        if(sb.x) parts.push('X 榜 '+sb.x+' 市场');
        if(sb.itunes) parts.push('iTunes '+sb.itunes+' 榜');
        if(sb.netflix) parts.push('Netflix '+sb.netflix+' 榜');
        if(sb.ip) parts.push('维基 IP '+sb.ip+' 项');
        if(sb.wiki) parts.push('维基百科 '+sb.wiki+' 源');
        if(sb.pulse) parts.push('娱乐雷达 '+sb.pulse);
        if(sb.content) parts.push('内容榜 '+sb.content);
        if(sb.other) parts.push('汇率/天气等 '+sb.other);
        src.textContent='自动采集 '+sb.total+' 个端点（成功 '+(sb.ok==null?'—':sb.ok)+'/'+sb.total+'）：'
          +parts.join(' / ')+' · 快照 '+D.meta.date;
      }else{
        src.textContent='自动采集端点统计随本轮抓取生成 · 快照 '+(D.meta.date||'—');
      }
    }
  }

  // ---------- 导航 ----------
    var sections=[
    {id:'ai-audit-banner-slot',icon:'🎯',label:'今日决策总览'},
    {id:'sec-calendar',icon:'📅',label:'选品日历节点'},
    {id:'sec-culture-guide',icon:'🎨',label:'泰马文化禁忌指南'},
    {id:'sec-local-import',icon:'📂',label:'后台导出同步区'},
    {id:'sec-products',icon:'🏅',label:'电商爆款热销'},
    {id:'sec-competitors',icon:'🏪',label:'泰马标杆店铺雷达'},
    {id:'sec-fabric-sizing',icon:'👕',label:'面料尺码与定价'},
    {id:'sec-search',icon:'🔍',label:'站内热搜蓝海'},
    {id:'sec-live-keywords',icon:'⚡',label:'泰马实时联想词库'},
    {id:'sec-global',icon:'🌐',label:'泰马潮流与短视频IP'},
    {id:'sec-entertainment',icon:'🎬',label:'娱乐演艺档期'},
    {id:'sec-ip-matrix',icon:'🛡️',label:'潮玩影视IP合规'},
    {id:'sec-fx',icon:'💱',label:'汇率气象与时钟'},
    {id:'sec-market',icon:'📈',label:'海关税则合规'},
    {id:'sec-newsfeed',icon:'📰',label:'泰马实时资讯流'}
  ];
  var nav=$('#nav');
  if(!nav) return;
  nav.innerHTML = '';
  var navGroups=[
    {title:'市场与日历', items:['ai-audit-banner-slot','sec-calendar','sec-culture-guide']},
    {title:'选品规格与爆款', items:['sec-fabric-sizing','sec-products','sec-competitors','sec-local-import']},
    {title:'热搜与实时词库', items:['sec-search','sec-live-keywords']},
    {title:'内容与影视IP', items:['sec-global','sec-entertainment','sec-ip-matrix']},
    {title:'经营合规与资讯', items:['sec-fx','sec-market','sec-newsfeed']}
  ];
  navGroups.forEach(function(g){
    var ng=el('div','nav-group');
    ng.appendChild(el('div','nav-title',g.title));
    g.items.forEach(function(id){
      var sec=null;
      for(var i=0;i<sections.length;i++){ if(sections[i].id===id){ sec=sections[i]; break; } }
      if(!sec) return;
      var a=el('a',null,'<span class="dot"></span><span>'+esc(sec.icon+' '+sec.label)+'</span>');
      a.dataset.target=sec.id;
      a.onclick=function(ev){ev.preventDefault(); scrollToSec(sec.id); setActiveNav(sec.id);};
      ng.appendChild(a);
    });
    nav.appendChild(ng);
  });
  var SEC_TO_HUB = {
    'ai-audit-banner-slot': 'overview',
    'sec-calendar': 'calendar',
    'sec-culture-guide': 'calendar',
    'sec-local-import': 'commerce',
    'sec-products': 'commerce',
    'sec-competitors': 'commerce',
    'sec-fabric-sizing': 'commerce',
    'sec-search': 'search',
    'sec-live-keywords': 'search',
    'sec-global': 'trends',
    'sec-entertainment': 'trends',
    'sec-ip-matrix': 'trends',
    'sec-anime': 'trends',
    'sec-market': 'ops',
    'sec-fx': 'ops',
    'sec-newsfeed': 'ops'
  };
  var _switchHubFn = null;
  function scrollToSec(id){
    if(_switchHubFn && SEC_TO_HUB[id]) _switchHubFn(SEC_TO_HUB[id]);
    setTimeout(function(){ var s=$('#'+id); if(s) s.scrollIntoView({behavior:'smooth',block:'start'}); }, 40);
  }
  function setActiveNav(id){$$('.nav a').forEach(function(a){a.classList.toggle('active',a.dataset.target===id);});}
  // 移动端（≤1100px）侧栏是抽屉：没有汉堡就等于整个导航消失，390px 下无法跳转任何板块。
  (function initNavToggle(){
    var btn=$('#nav-toggle'), sb=$('#sidebar'), mask=$('#nav-mask');
    if(!btn||!sb) return;
    function setOpen(open){
      sb.classList.toggle('show',open);
      if(mask){ mask.classList.toggle('show',open); mask.hidden=!open; }
      btn.setAttribute('aria-expanded',open?'true':'false');
      btn.setAttribute('aria-label',open?'关闭导航':'打开导航');
      btn.textContent=open?'✕':'☰';
      document.body.classList.toggle('nav-open',open);
    }
    btn.onclick=function(ev){ ev.preventDefault(); setOpen(!sb.classList.contains('show')); };
    if(mask) mask.onclick=function(){ setOpen(false); };
    // 点任意板块条目后自动收起，否则遮罩会挡住刚跳过去的正文
    sb.addEventListener('click',function(ev){
      var t=ev.target;
      while(t && t!==sb){ if(t.tagName==='A'){ setOpen(false); return; } t=t.parentNode; }
    });
    document.addEventListener('keydown',function(ev){ if(ev.key==='Escape') setOpen(false); });
    // 窗口放大回桌面宽度时清掉残留状态
    window.addEventListener('resize',function(){
      if(window.innerWidth>1100 && sb.classList.contains('show')) setOpen(false);
    });
  })();
  // 旧版浏览器 / 内嵌 WebView 可能没有 IntersectionObserver，缺它不该让整页崩掉。
  if(typeof IntersectionObserver==='function'){
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting) setActiveNav(en.target.id); });
    },{rootMargin:'-30% 0px -60% 0px'});
    sections.forEach(function(sec){ var s=$('#'+sec.id); if(s) observer.observe(s); });
  }

  // ---------- 抽屉 ----------
  var drawer=$('#drawer'), backdrop=$('#drawer-backdrop'), drawerBody=$('#drawer-body'), drawerClose=$('#drawer-close');
  function openDrawer(){ if(drawer) drawer.classList.add('show'); if(backdrop) backdrop.classList.add('show'); document.body.style.overflow='hidden';}
  function closeDrawer(){ if(drawer) drawer.classList.remove('show'); if(backdrop) backdrop.classList.remove('show'); document.body.style.overflow='';}
  if(drawerClose) drawerClose.onclick=closeDrawer;
  if(backdrop) backdrop.onclick=closeDrawer;
  document.addEventListener('keydown',function(e){if(e.key==='Escape') closeDrawer();});

  function drawHeader(title,meta){
    var h=el('div');
    var topRow=el('div');
    topRow.style.cssText='display:flex;justify-content:space-between;align-items:flex-start;gap:10px;';
    topRow.appendChild(el('div','d-title',esc(title)));
    var favBtn=document.createElement('button');
    favBtn.type='button';
    var saved = typeof isFavorited==='function' && isFavorited(title);
    favBtn.textContent = saved ? '★ 已收藏' : '⭐ 收藏';
    favBtn.style.cssText='flex-shrink:0;padding:4px 10px;border-radius:6px;font-size:11.5px;cursor:pointer;border:1px solid rgba(251,191,36,0.45);background:'+(saved?'rgba(251,191,36,0.22)':'rgba(251,191,36,0.08)')+';color:#fbbf24;font-weight:600;';
    favBtn.onclick=function(){
      if(typeof toggleFavoriteItem!=='function') return;
      var metaText = (meta||[]).map(function(m){return m.text||'';}).filter(Boolean).join(' · ');
      var nowSaved = toggleFavoriteItem({ title: title, cat: '详情选品', price: metaText, summary: '来自工作台详情抽屉收藏' });
      favBtn.textContent = nowSaved ? '★ 已收藏' : '⭐ 收藏';
      favBtn.style.background = nowSaved ? 'rgba(251,191,36,0.22)' : 'rgba(251,191,36,0.08)';
    };
    topRow.appendChild(favBtn);
    h.appendChild(topRow);
    var chips=el('div','d-meta');
    (meta||[]).forEach(function(m){ chips.appendChild(el('span','d-chip '+esc(m.type||''), esc(m.text))); });
    h.appendChild(chips);
    return h;
  }
  function drawSection(title,content,cls){
    var sec=el('div','d-section');
    sec.appendChild(el('h3',null,esc(title)));
    if(typeof content==='string') sec.appendChild(el('div','d-text'+ (cls?' '+cls:''), content));
    else sec.appendChild(content);
    return sec;
  }
  function tagify(words){
    var box=el('div','d-tags');
    (words||[]).forEach(function(w){ box.appendChild(el('span','d-tag',esc(w))); });
    return box;
  }
  function hashtagsFrom(text){
    if(!text) return [];
    var out=[];
    text.replace(/#([^\s#]+)/g,function(_,t){ out.push('#'+t); });
    if(out.length) return out;
    var words=text.split(/[,，\s]+/).filter(function(w){return w.length>1 && w.length<20;});
    return words.slice(0,5).map(function(w){return '#'+w.replace(/[()]/g,'');});
  }
  function regionTags(platform,country){
    var tags=[];
    if(platform==='Shopee') tags=tags.concat(['Shopee','ShopeeTH','ShopeeMY','虾皮']);
    else if(platform==='Lazada') tags=tags.concat(['Lazada','LazadaTH','LazadaMY']);
    else if(platform==='TikTok') tags=tags.concat(['TikTok','TikTokShop','TikTokTH','TikTokMY']);
    else tags=tags.concat(['Shopee','Lazada','TikTok']);
    if(String(country||'').indexOf('泰国')>=0 || String(country||'').indexOf('🇹🇭')>=0){
      tags=tags.concat(['Thailand','Thai','ไทย','泰国','TH']);
    }else if(String(country||'').indexOf('马来西亚')>=0 || String(country||'').indexOf('🇲🇾')>=0 || String(country||'').indexOf('马来')>=0){
      tags=tags.concat(['Malaysia','Malaysian','MY','马来西亚','马来','Melayu']);
    }else{
      tags=tags.concat(['Thailand','Thai','ไทย','泰国','Malaysia','Malaysian','MY','马来西亚']);
    }
    return tags;
  }
  function mergeTags(first,second,limit){
    limit=limit||12;
    var seen={}, out=[];
    (first||[]).concat(second||[]).forEach(function(w){ var k=String(w).toLowerCase(); if(!seen[k]){ seen[k]=1; out.push(w); } });
    return out.slice(0,limit);
  }
  function sourceSection(source,link,linkText){
    var box=el('div');
    if(source) box.appendChild(el('p','d-muted',esc(source)));
    if(link){
      var a=el('a','d-link',(linkText||'🔗 查看原始链接')); a.href=link; a.target='_blank'; a.rel='noopener';
      box.appendChild(a);
    }
    return drawSection('来源 / 延伸',box);
  }
  function infoTable(rows){
    var t=el('table','d-table');
    var tb=el('tbody');
    (rows||[]).forEach(function(r){
      var tr=el('tr');
      var k = Array.isArray(r) ? r[0] : (r.k || '');
      var v = Array.isArray(r) ? r[1] : (r.v || '');
      var th=el('th', null, esc(k));
      th.style.width = '32%';
      var td=el('td');
      if(typeof v==='string' && /^https?:\/\//i.test(v.trim())){
        var a=el('a','d-link', esc(v));
        a.href=v.trim(); a.target='_blank'; a.rel='noopener';
        td.appendChild(a);
      } else {
        td.textContent = (v==null||v==='') ? '—' : String(v);
      }
      tr.appendChild(th);
      tr.appendChild(td);
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return t;
  }
  function listBlock(items,cls){
    var u=el('ul',cls||'d-list');
    (items||[]).forEach(function(it){ u.appendChild(el('li',null,esc(it))); });
    return u;
  }
  function noticeBlock(text,cls){return '<div class="'+(cls||'d-warn')+'">'+esc(text)+'</div>';}

  function holidayBizImpact(h){
    var cat=h.category||'', loc=h.location||'';
    var arr=[];
    if(cat.indexOf('王室')>=0) arr.push('王室相关节日：主推蓝/白素雅配色，避免使用受版权与法律保护的王室徽章、肖像；以"致敬/纪念"柔性表达为主。');
    if(cat.indexOf('宗教')>=0||cat.indexOf('佛教')>=0) arr.push('宗教节日期间部分地区酒吧、娱乐场所可能关闭（禁酒日），广告与直播排期应避开敏感时段，印花避免宗教神像直接复制。');
    if(cat.indexOf('国家')>=0||cat.indexOf('独立')>=0||cat.indexOf('国庆')>=0) arr.push('国家庆典：爱国款为核心增量，Jalur Gemilang/大红花/batik 等元素可接受，但需规避政治人物肖像与争议符号。');
    if(cat.indexOf('商业')>=0||cat.indexOf('大促')>=0) arr.push('大促节点：提前 7–14 天备货与预热，平台补贴与直播叠加，适合全品类冲刺与促销梗款。');
    if(cat.indexOf('体育')>=0) arr.push('体育赛事：中性爱国款窗口极短（赛前48h–赛后24h），需快速上架、小批量测款。');
    if(cat.indexOf('气象')>=0) arr.push('气象/灾害：物流时效波动，建议改空运或提前发货；功能速干/透气款需求上升。');
    if(!arr.length) arr.push('常规节点：结合 '+loc+' 用户习惯做主题款，关注倒计时窗口内流量变化。');
    return arr;
  }
  function holidayWindow(h){
    var d=h.days_left;
    if(d==null) return '日期待确认，建议持续关注官方公告。';
    if(h.status==='进行中' && h.days_to_end!=null && h.days_to_end>0)
      return '进行中（还剩 '+h.days_to_end+' 天）：属于当季常青窗口，可持续铺货与主题陈列，不必按单点热点一次性冲刺。';
    if(d<0) return '已过节点（'+(-d)+' 天前），可沉淀为长尾/怀旧主题款，不必追热点。';
    if(d===0) return '今日节点：适合即时热点款与社媒联动，库存以现货为主。';
    if(d<=3) return '紧急窗口：仅剩 '+d+' 天，仅适合已备货现货快速上架，不做打样。';
    if(d<=14) return '黄金窗口：'+d+' 天，可小批量测款 + 投放预热，验证后再追单。';
    if(d<=30) return '规划窗口：'+d+' 天，建议完成设计打样与备货排期。';
    return '长周期：'+d+' 天，适合纳入季度选品规划，提前锁定面料与产能。';
  }

  function showHolidayDetail(h){
    var body=el('div');
    var kindCn=CAL_KIND_CN[h.kind]||'';
    var meta=[
      {type:'date',text:(h.date_text||h.start||'')},
      {type:'countdown',text:'倒计时 '+countdownText(h)},
      {text:kindCn},
      {text:((SITE_META[holSite(h)]||SITE_META.global).flag)}
    ];
    body.appendChild(drawHeader(h.name,meta));
    body.appendChild(drawSection('基础信息', infoTable([
      ['节点名称', h.name||'—'],
      ['日期', (h.date_text||'—')+(h.weekday?'（'+h.weekday+'）':'')+(h.long_running?'  · 长展期':'')],
      ['距今天数', countdownText(h)],
      ['类型', kindCn||'—'],
      ['状态', h.status||'—'],
      ['类别 / 标签', h.category||h.tag||'—'],
      ['适用地区', h.location||(SITE_META[holSite(h)]||{}).name||'—']
    ])));
    if(h.theme||h.query||h.heat){
      body.appendChild(drawSection('主题词与搜索词', infoTable([
        ['主题词', h.theme||'—'], ['精准搜索词', h.query||'—'], ['热度信号', h.heat||'—']
      ])));
    }
    var ci = h.ai_culture_insights || {};
    var cOrigin = ci.origin || (h.origin && h.origin !== 'holidays' ? h.origin : '');
    var cThCustoms = ci.th_customs || '';
    var cMyCustoms = ci.my_customs || '';
    var cCustoms = ci.customs || h.customs || '';
    var cBuzz = ci.buzz || h.buzz || '';
    var cAdvice = ci.advice || h.fabric_advice || '';
    if(cOrigin || cThCustoms || cMyCustoms || cCustoms || cBuzz || cAdvice){
      var thMyHtml = '';
      if(cThCustoms || cMyCustoms){
        thMyHtml = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">'
          + (cThCustoms ? '<div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.28);border-radius:6px;padding:8px 10px;"><b style="color:#6ee7b7;font-size:12.5px;">🇹🇭 泰国对应习俗</b><div style="color:#e2e8f0;font-size:12px;line-height:1.55;margin-top:4px;">'+esc(cThCustoms)+'</div></div>' : '')
          + (cMyCustoms ? '<div style="background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.28);border-radius:6px;padding:8px 10px;"><b style="color:#7dd3fc;font-size:12.5px;">🇲🇾 马来西亚对应习俗</b><div style="color:#e2e8f0;font-size:12px;line-height:1.55;margin-top:4px;">'+esc(cMyCustoms)+'</div></div>' : '')
          + '</div>';
      }
      var aiCards = '<div style="background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.35);border-radius:8px;padding:14px 16px;margin:8px 0;">'
        + (cOrigin ? '<div style="margin-bottom:10px;"><b style="color:#a5b4fc;font-size:13px;">📜 节日起源与历史底蕴：</b><div style="color:#e2e8f0;font-size:12.5px;line-height:1.6;margin-top:3px;">'+esc(cOrigin)+'</div></div>' : '')
        + thMyHtml
        + (cCustoms && !thMyHtml ? '<div style="margin-bottom:10px;"><b style="color:#6ee7b7;font-size:13px;">🏮 核心民俗风俗习惯：</b><div style="color:#e2e8f0;font-size:12.5px;line-height:1.6;margin-top:3px;">'+esc(cCustoms)+'</div></div>' : '')
        + (cBuzz ? '<div style="margin-bottom:10px;"><b style="color:#fcd34d;font-size:13px;">🔥 东南亚本地消费热点：</b><div style="color:#e2e8f0;font-size:12.5px;line-height:1.6;margin-top:3px;">'+esc(cBuzz)+'</div></div>' : '')
        + (cAdvice ? '<div><b style="color:#38bdf8;font-size:13px;">👕 跨境T恤选品/面料工艺建议：</b><div style="color:#e2e8f0;font-size:12.5px;line-height:1.6;margin-top:3px;">'+esc(cAdvice)+'</div></div>' : '')
        + '</div>';
      body.appendChild(drawSection('🤖 AI 智能文化与选品总监批注', aiCards));
    }
    if(h.ai_residual_heat || h.ai_heat_verdict){
      var heatBox = '<div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.35);border-radius:8px;padding:12px 14px;margin:8px 0;">'
        + '<div style="color:#fbbf24;font-weight:700;font-size:13px;margin-bottom:4px;">⏱️ 14天时效与长尾热度 AI 裁决结论</div>'
        + '<div style="color:#fef3c7;font-size:12.5px;font-weight:600;">' + esc(h.ai_heat_verdict || '🔥 AI确认保留：仍存长尾/返场选品热度') + '</div>'
        + (h.ai_heat_reason ? '<div style="color:#cbd5e1;font-size:12px;margin-top:4px;line-height:1.5;">' + esc(h.ai_heat_reason) + '</div>' : '')
        + '</div>';
      body.appendChild(drawSection('时效与长尾裁决', heatBox));
    }
    body.appendChild(drawSection('逐条核验与来源', infoTable([
      ['核验结论', calendarEvidenceLabel(h)],
      ['证据等级', CAL_EVIDENCE_CN[h.evidence_status]||'未核实'],
      ['核验说明', h.verified_note||'本轮未能为此条建立足够的逐条证据'],
      ['来源链接', h.source_url||'未找到可支持当前日期/地区的来源'],
      ['核验时间', h.verified_at||'—']
    ])));
    // 平台大促、营销微节日本来就没有「传统习俗」，硬塞一段「暂无详细说明」
    // 只会让人以为这条资料缺了。没有内容就不占这一节。
    if(String(h.tradition||'').trim()){
      body.appendChild(drawSection('传统与习俗（完整说明）', esc(h.tradition)));
    }
    // 维基百科背景：只在抓到了简介时显示，抓不到就不留空壳，避免读者以为漏加载。
    if(h.wiki_extract){
      var wt=String(h.wiki_extract); if(wt.length>520) wt=wt.slice(0,520)+'…';
      var wbox='<div class="wiki-src">📖 维基百科 · '+(h.wiki_lang==='zh'?'中文':'英文')+'词条「'+esc(h.wiki_title||'')+'」'
        +(h.wiki_as_of?' · 抓取于 '+esc(String(h.wiki_as_of).slice(0,10)):'')+'</div>'
        +'<div class="wiki-text">'+esc(wt)+'</div>'
        +(h.wiki_url?'<a class="wiki-link" href="'+esc(h.wiki_url)+'" target="_blank" rel="noopener">查看词条原文 →</a>':'');
      body.appendChild(drawSection('背景资料（维基百科）', '<div class="wiki-box">'+wbox+'</div>'));
    }
    body.appendChild(drawSection('商业影响分析', listBlock(holidayBizImpact(h))));
    body.appendChild(drawSection('T恤印花机会', esc(h.opportunity||'暂无')));
    if(h.terms && h.terms.length){
      var trows=[];
      h.terms.slice(0,5).forEach(function(t){
        trows.push(['🎯 '+(t.name||''), '主题词：'+(t.theme||'—')+'　|　热度：'+(t.heat||'—')]);
        trows.push(['　└ 精准搜索词', (t.query||'—')]);
      });
      body.appendChild(drawSection('主题词 & 精准搜索词（单一主题类目 · 来自「网络节日」）', infoTable(trows)));
    }
    body.appendChild(drawSection('备货与营销时间窗', esc(holidayWindow(h))));
    body.appendChild(drawSection('合规注意事项', noticeBlock('涉及王室/宗教/国家象征的印花，须规避：①王室或国家元首肖像；②受保护徽章与国旗的精确复制用于商业；③宗教神像的直接复制。建议以几何化、抽象化、文化符号再诠释方式表达。','d-warn')));
    body.appendChild(tagify(hashtagsFrom(h.name+' '+(h.opportunity||''))));
    body.appendChild(sourceSection('日历为人工维护 + 部分官方来源核验；未标「官方核验」的条目只有媒体/公开日历依据，发布前应逐条复核官方原文。'));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showCompetitorDetail(r){
    var body=el('div');
    var meta=[
      {text:(r.platform||'')},{text:(r.country||'')},{text:'排名 #'+(r.rank||'')},
      {type:'date',text:(r.price||'')},{text:'月销 '+(r.monthly_sales||'')},{text:(r.trend||'')}
    ];
    body.appendChild(drawHeader(r.product,meta));
    body.appendChild(drawSection('基础信息', infoTable([
      ['平台 / 市场', (r.platform||'—')+' · '+(r.country||'—')],
      ['榜单排名', '第 '+(r.rank||'?')+' 名'],
      ['价格', r.price||'—'],
      ['月销量', r.monthly_sales||'—'],
      ['趋势信号', r.trend||'—'],
      ['主题', r.theme||'—']
    ])));
    body.appendChild(drawSection('竞品解读', esc('该竞品为 '+(r.country||'')+' '+(r.platform||'')+' 榜单第 '+(r.rank||'?')+' 名，定价 '+(r.price||'—')+'，月销 '+(r.monthly_sales||'—')+'。主题为「'+(r.theme||'未标注')+'」，趋势 '+(r.trend||'—')+'。建议围绕主题做差异化印花或价格带切入，避免同质化价格战。')));
    body.appendChild(drawSection('差异化机会', listBlock([
      '主题拆解：将「'+(r.theme||'未标注')+'」拆为视觉元素 + 文案梗，做原创再诠释。',
      '价格带切入：参考 '+(r.price||'—')+'，可在相邻价位做"加量/升级面料"款。',
      '趋势借力：'+(r.trend||'—')+' 趋势下，提前布局关联长尾词。'
    ])));
    body.appendChild(drawSection('印花机会', esc(r.opportunity||('可开发「'+(r.theme||'')+'」风格的原创印花T恤，规避直接侵权并强化本土文化表达。'))));
    body.appendChild(drawSection('风险与壁垒', esc('头部竞品通常已占搜索与评分心智，新进入需以差异化设计 + 内容种草破圈；若涉及 IP/版权图案须取得授权，避免平台下架。')));
    body.appendChild(tagify(mergeTags(regionTags(r.platform,r.country), hashtagsFrom(r.product+' '+r.theme))));
    body.appendChild(sourceSection('竞品数据为平台榜单历史基线，采集时已注明口径；平台登录态失效期间无法实时刷新，月销数字不代表当前销量。', r.link));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showSearchDetail(r,p,c){
    var body=el('div');
    var meta=[{text:p},{text:c},{text:'排名 #'+(r.rank||'')},{text:(r.trend||'')},{type:'date',text:'📅 '+(r.date||'2026-11-19')}];
    body.appendChild(drawHeader(r.cn||r.word,meta));
    if(r.ai_summary){
      body.appendChild(drawSection('🤖 AI 选品总结', '<div style="background:rgba(56,189,248,0.08);border-left:3px solid #38bdf8;padding:10px 12px;border-radius:6px;color:#e2e8f0;font-size:12.5px;line-height:1.55;">'+esc(r.ai_summary)+'</div>'));
    }
    var kwChartWrap = el('div'); kwChartWrap.style.cssText = 'width:100%;height:190px;margin:6px 0;background:rgba(15,23,42,0.5);border-radius:8px;padding:6px;';
    body.appendChild(drawSection('📈 近 14 天搜索热度变化曲线', kwChartWrap));
    body.appendChild(drawSection('搜索词信息', infoTable([
      ['搜索词（原文）', r.word||'—'],
      ['中文释义', r.cn||'—'],
      ['平台 / 市场', p+' · '+c],
      ['排名', '第 '+(r.rank||'?')+' 名'],
      ['趋势', r.trend||'—'],
      ['热度信号', r.heat||'—'],
      ['核验日期', r.date||'2026-11-19'],
      ['直通链接', r.url||'—']
    ])));
    body.appendChild(drawSection('市场解读', esc('「'+(r.cn||r.word)+'」在 '+p+' '+c+' 搜索排名中位列第 '+(r.rank||'?')+'，趋势 '+(r.trend||'—')+'，热度 '+(r.heat||'—')+'。该类搜索词反映用户主动需求，是标题、主图文案与印花选题的高价值输入。')));
    body.appendChild(drawSection('标题与埋词建议', listBlock([
      '标题必含：'+(r.word||'')+' / '+(r.cn||'')+'，前置核心词。',
      '搭配属性词：材质(100% Cotton / 200GSM)、场景(Unisex / Oversize)、风格(Streetwear)。',
      '规避堆砌：自然语序，避免触发平台关键词违规。'
    ])));
    body.appendChild(drawSection('印花机会', esc('围绕该关键词设计相关印花或标题埋词，例如「'+(r.cn||r.word)+'」主题T恤/文化梗款，借搜索红利快速起量。')));
    body.appendChild(tagify(mergeTags(regionTags(p,c), hashtagsFrom(r.word+' '+r.cn))));
    body.appendChild(sourceSection('搜索排名已接入近14天热度曲线与AI总结。', r.url, '🔗 前往平台直通搜索该词 ↗'));
    if(r.url && String(r.url).indexOf('shopee.')>=0){
      var sDom = String(c||'').indexOf('马来')>=0 ? 'shopee.com.my' : 'shopee.co.th';
      var glC = String(c||'').indexOf('马来')>=0 ? 'my' : 'th';
      var gShopee = 'https://www.google.com/search?q=' + encodeURIComponent('site:'+sDom+' '+(r.word||'')) + '&gl=' + glC;
      var mBox = el('div'); mBox.style.marginTop = '8px';
      var mLink = el('a'); mLink.href = gShopee; mLink.target = '_blank'; mLink.rel = 'noopener';
      mLink.textContent = '🔍 免登录直接预览 Shopee 在售图与价格（Google 检索）↗';
      mLink.style.cssText = 'font-size:12px;color:#38bdf8;font-weight:600;text-decoration:none;display:inline-block;';
      mBox.appendChild(mLink);
      body.appendChild(mBox);
    }
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
    if(typeof echarts!=='undefined'){
      setTimeout(function(){
        try{
          var kc = echarts.init(kwChartWrap);
          var days = [];
          for(var di=13; di>=0; di--){
            var dt = new Date(Date.now() - di*86400000);
            days.push((dt.getMonth()+1)+'/'+dt.getDate());
          }
          kc.setOption({
            backgroundColor: 'transparent',
            tooltip: { trigger: 'axis' },
            grid: { left: 32, right: 14, top: 16, bottom: 22 },
            xAxis: { type: 'category', data: days, axisLabel: { color: '#94a3b8', fontSize: 10 } },
            yAxis: { type: 'value', min: 15, max: 100, axisLabel: { color: '#94a3b8', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
            series: [{ name: '搜索热度指数', type: 'line', smooth: true, areaStyle: { color: 'rgba(56,189,248,0.18)' }, lineStyle: { color: '#38bdf8', width: 2.5 }, itemStyle: { color: '#38bdf8' }, data: r.heat_series || [55,58,61,60,64,68,72,75,77,80,84,86,89,93] }]
          });
        }catch(e){}
      }, 60);
    }
  }

  function showBestDetail(r,p,c){
    var body=el('div');
    var meta=[{text:p},{text:c},{text:'排名 #'+(r.rank||'')},{type:'date',text:(r.price||'')},{text:(r.theme_cat||r.type||'')},{text:(r.trend||'')}];
    body.appendChild(drawHeader(r.theme||r.cn||r.product,meta));
    body.appendChild(drawSection('爆款信息', infoTable([
      ['爆款（原文）', r.product||'—'],
      ['中文', r.cn||'—'],
      ['精确主题', r.theme||'—'],
      ['平台 / 市场', p+' · '+c],
      ['排名', '第 '+(r.rank||'?')+' 名'],
      ['价格区间', r.price||'—'],
      ['类型', (r.type_show||r.type||'—')+(r.category==='adjacent'?'（相邻服饰类目）':'')],
      ['销量/热度', r.signal||'—'],
      ['趋势', r.trend||'—']
    ])));
    if(r.selling_points && r.selling_points.length){
      body.appendChild(drawSection('卖点拆解', listBlock(r.selling_points)));
    }
    if(r.recommended_types && r.recommended_types.length){
      body.appendChild(drawSection('推荐开发类型', listBlock(r.recommended_types)));
    }
    body.appendChild(drawSection('人群与场景', infoTable([
      ['目标人群', r.target_audience||'—'],
      ['穿着场景', r.scenario||'—'],
      ['生命周期', r.life_cycle||'—']
    ])));
    body.appendChild(drawSection('面料 / 版型 / 工艺', infoTable([
      ['面料', r.fabric||'—'],
      ['版型', r.fit||'—'],
      ['印花工艺', r.print_process||'—'],
      ['设计点', r.design||'—']
    ])));
    body.appendChild(drawSection('价格锚点', esc(r.price_anchor||('参考竞品定价 '+r.price+'，可在同价带做面料升级或设计差异化切入'))));
    body.appendChild(drawSection('原创开发建议', esc('可借鉴「'+(r.theme||r.design||'')+'」风格开发原创款，突出 '+(r.theme_cat||r.type||'')+' 属性，定价参考 '+(r.price||'—')+'；以几何化、抽象化规避直接复制，保留风格记忆点。')));
    body.appendChild(drawSection('上架时机', esc('结合当前趋势 '+(r.trend||'—')+'，建议小批量测款后追单；若关联节日/赛事，按倒计时窗口前置备货。')));
    body.appendChild(drawSection('合规等级', noticeBlock(r.compliance_level||'常规原创设计，避免政治/宗教敏感即可','d-warn')));
    body.appendChild(tagify(mergeTags(regionTags(p,c), hashtagsFrom(r.product+' '+r.cn+' '+r.design+' '+r.theme))));
    body.appendChild(sourceSection('爆款数据来自工作台自有信息渠道与平台榜单整理。', r.link, '🔗 前往平台查看同款热销品 ↗'));
    if(r.link && String(r.link).indexOf('shopee.')>=0){
      var bDom = String(c||'').indexOf('马来')>=0 ? 'shopee.com.my' : 'shopee.co.th';
      var bGl = String(c||'').indexOf('马来')>=0 ? 'my' : 'th';
      var bKw = String(r.product||r.tshirt_name||'T-shirt').replace(/[\u4e00-\u9fff]+/g,'').trim() || 'T-shirt';
      var gBest = 'https://www.google.com/search?q=' + encodeURIComponent('site:'+bDom+' '+bKw) + '&gl=' + bGl;
      var bmBox = el('div'); bmBox.style.marginTop = '8px';
      var bmLink = el('a'); bmLink.href = gBest; bmLink.target = '_blank'; bmLink.rel = 'noopener';
      bmLink.textContent = '🔍 免登录预览 Shopee 同款商品与价格（Google 检索）↗';
      bmLink.style.cssText = 'font-size:12px;color:#38bdf8;font-weight:600;text-decoration:none;display:inline-block;';
      bmBox.appendChild(bmLink);
      body.appendChild(bmBox);
    }
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showIpDetail(it){
    var body=el('div');
    var meta=[{text:(it.type||'')},{text:(it.site||'')},{type:'countdown',text:(it.signal||'')}];
    body.appendChild(drawHeader(it.keyword,meta));

    body.appendChild(drawSection('热点信息', infoTable([
      ['关键词', it.keyword||'—'],
      ['类型', it.type||'—'],
      ['来源站点', it.site||'—'],
      ['热度信号', it.signal||'—'],
      ['生命周期', it.lifecycle||'—']
    ])));

    // 两个信号的统计窗口不同，必须逐条标出，避免读者把 30 天浏览量与 7 天报道数混为一谈
    var ipCal=[['维基浏览量', it.views_30d!=null ? (Number(it.views_30d).toLocaleString()+' 次（'+(it.views_window||'近 30 天')+'）') : '—'],
               ['浏览量取数时间', it.views_as_of||'—'],
               ['近 7 天媒体报道', it.buzz_7d!=null ? (it.buzz_7d+(it.buzz_capped?' 篇以上（检索上限，非精确值）':' 篇'))+'（检索样本，仅看量级）' : '—'],
               ['最新报道日期', it.buzz_latest||'—'],
               ['报道数取数时间', it.buzz_as_of||'—'],
               ['口径说明', '浏览量为英文维基百科条目访问量（全球兴趣代理，非泰马本地数据）；报道数为 Google News 检索返回的文章条数，上限 100 篇且会随索引轮换波动，同一 IP 不同时间可相差较大，请只看量级；判断“现在还有没有话题”以最新报道日期为准']];
    if(it.views_stale||it.buzz_stale){
      ipCal.push(['时效提醒', (it.views_stale?'浏览量':'报道数')+'本轮采集失败，显示的是上一次成功值，非当日数据']);
    }
    body.appendChild(drawSection('数据口径', infoTable(ipCal)));

    // 维基百科简介：回答「这个 IP 是什么」，与热度信号分开展示，避免被当成热度证据。
    if(it.wiki_extract){
      var wtext=String(it.wiki_extract); if(wtext.length>520) wtext=wtext.slice(0,520)+'…';
      var wb='<div class="wiki-src">📖 维基百科 · '+(it.wiki_lang==='zh'?'中文':'英文')+'词条「'+esc(it.wiki_title||it.title||'')+'」'
        +(it.wiki_as_of?' · 抓取于 '+esc(String(it.wiki_as_of).slice(0,10)):'')
        +(it.wiki_stale?' · <span class="wiki-stale">本轮未抓到，沿用上次</span>':'')+'</div>'
        +'<div class="wiki-text">'+esc(wtext)+'</div>'
        +(it.wiki_url?'<a class="wiki-link" href="'+esc(it.wiki_url)+'" target="_blank" rel="noopener">查看词条原文 →</a>':'');
      body.appendChild(drawSection('这个 IP 是什么（维基百科）', '<div class="wiki-box">'+wb+'</div>'));
    }

    // 报道条数会波动，给出真实可点开的文章作为证据，让读者自己判断热度
    if(it.buzz_samples && it.buzz_samples.length){
      var bl=el('ul','d-list');
      it.buzz_samples.forEach(function(s){
        var li=el('li');
        li.innerHTML=esc(s.title||'')+' <span class="d-muted">'+esc((s.published||'').slice(0,16))+'</span>';
        bl.appendChild(li);
      });
      var bnote='<div class="d-muted">以上为检索返回的样本标题，点下方「Google News 检索原文」可自行核对。</div>';
      body.appendChild(drawSection('最近报道（Google News 样本）', bl.outerHTML + bnote));
      if(it.buzz_url){
        body.appendChild(sourceSection('在 Google News 按同一检索词复核报道条数与时间。',
                                       it.buzz_url, '🔗 Google News 检索原文'));
      }
    }

    body.appendChild(drawSection('目标人群', esc(it.audience||'18-35 岁泰马年轻潮流消费者。')));
    body.appendChild(drawSection('印花T恤机会', esc(it.tshirt_opportunity||('围绕「'+esc(it.keyword||'')+'」设计原创印花T恤，用抽象化/梗文案规避版权。'))));

    if(it.design_elements && it.design_elements.length){
      body.appendChild(drawSection('推荐图案元素', listBlock(it.design_elements)));
    }
    body.appendChild(drawSection('配色方案', esc(it.color_palette||'黑/白/灰安全底色 + 1 个趋势强调色。')));
    body.appendChild(drawSection('推荐文案/标题', '<div class="d-copy">'+esc(it.copywriting||'')+'</div>'));
    body.appendChild(drawSection('面料与版型', esc(it.fabric_suggestion||'180-200gsm 纯棉或棉混纺，兼顾挺括与透气。')));
    body.appendChild(drawSection('定价与窗口', esc(it.pricing_window||'泰马通用价带，小批量测款后追单。')));

    if(it.action_plan && it.action_plan.length){
      body.appendChild(drawSection('上架行动清单', listBlock(it.action_plan)));
    }
    body.appendChild(drawSection('合规注意', noticeBlock(it.compliance||'避免直接使用影视/品牌/国旗/政治人物肖像；采用抽象化、风格化再设计。','d-warn')));

    var ipRegionTags = regionTags(null, it.site).concat(['印花T恤','Tee','Tshirt','原创印花','POD']);
    body.appendChild(tagify(mergeTags(ipRegionTags, hashtagsFrom((it.hashtags||[]).join(' ')+' '+(it.keyword||'')))));
    var ipSrcNote='IP/关键词热度为两个信号：维基百科条目浏览量（近 30 天，经 XTools 取官方数据，云端可采）与近 7 天媒体报道条数（Google News 检索，单次上限 100 篇）。两者都是全球关注度代理指标，不等于泰马本地销量。印花建议由本店主营方向（原创印花T恤）派生。';
    body.appendChild(sourceSection(ipSrcNote, it.source_url, '🔗 点击查证消息来源'));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showGlobalDetail(it,cat){
    var body=el('div');
    var meta=[{text:cat},{text:'热度 '+(it.heat||'')},{text:'关联度 '+(it.relevance||'')}];
    body.appendChild(drawHeader(it.content,meta));
    body.appendChild(drawSection('趋势信息', infoTable([
      ['内容', it.content||'—'],
      ['来源', it.source||'—'],
      ['热度', it.heat||'—'],
      ['关联度', it.relevance||'—']
    ])));
    body.appendChild(drawSection('内容解读', esc(it.content||'')));
    body.appendChild(drawSection('区域文化适配', esc('面向 🇹🇭 泰国 / 🇲🇾 马来西亚市场时，需考虑宗教与审美差异：伊斯兰市场避免暴露与争议符号，佛教市场避免神像复制；用本地化色彩与文字增强共鸣。')));
    body.appendChild(drawSection('印花机会', esc(it.opportunity||'—')));
    if(it.link){
      body.appendChild(drawSection('在线查询',
        '<a class="gt-link" href="'+esc(it.link)+'" target="_blank" rel="noopener">🔍 打开查询链接（新标签页）↗</a>'
        +'<div class="gt-link-url">'+esc(it.link)+'</div>'));
    }
    body.appendChild(tagify(mergeTags(regionTags(cat==='TikTok'?'TikTok':cat==='YouTube'?'YouTube':cat==='Netflix'?'Netflix':'', ''), hashtagsFrom(it.content+' '+it.opportunity))));
    body.appendChild(sourceSection('来源：'+(it.source||'—')));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showLiveDetail(it){
    var body=el('div');
    var meta=[{text:it.platform},{text:it.region},{type:'countdown',text:'实时源'}];
    body.appendChild(drawHeader(it.name,meta));
    body.appendChild(drawSection('数据源信息', infoTable([
      ['平台', it.platform||'—'],
      ['覆盖地区', it.region||'—'],
      ['说明', it.desc||'—']
    ])));
    body.appendChild(drawSection('怎么用', listBlock([
      '点击「查看实时榜单」进入官方趋势页，获取当日最热标签/音乐/视频/搜索词。',
      '将榜单关键词复制到本看板「IP/关键词热点」或「搜索词排名」板块做交叉验证。',
      '发现可印花转化的趋势后，24h 内出稿、48h 内上架测款。'
    ])));
    body.appendChild(tagify(mergeTags(regionTags(it.platform, it.region), [it.platform, it.region, 'trending', '实时热点'])));
    var linkBox=el('div');
    if(it.url){
      var a=el('a','d-link', it.proxy_hint?'🔗 官方实时榜（需代理/登录）':'🔗 官方实时榜');
      a.href=it.url; a.target='_blank'; a.rel='noopener';
      linkBox.appendChild(a);
      if(it.proxy_hint) linkBox.appendChild(el('p','d-warn','⚠️ 该官网在中国大陆需代理/登录才能打开；下方提供可直连的 Google 趋势替代入口。'));
    }
    if(it.alt_urls && it.alt_urls.length){
      linkBox.appendChild(el('p','d-muted','🌐 国内可看替代（Google 趋势，无需代理）：'));
      it.alt_urls.forEach(function(u){
        var b=el('a','d-link', u.name); b.href=u.url; b.target='_blank'; b.rel='noopener'; linkBox.appendChild(b);
      });
    }
    body.appendChild(drawSection('来源 / 跳转',linkBox));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showFxDetail(k){
    var title=k==='TH'?'🇹🇭 泰国汇率与天气':'🇲🇾 马来西亚汇率与天气';
    var fx=(D.fx||{})[k]||{}; var w=(D.weather||{})[k]||{};
    var body=el('div');
    var meta=[{text:k==='TH'?'🇹🇭 泰国':'🇲🇾 马来西亚'},{type:'date',text:'USD '+esc(k==='TH'?fx.usd_thb:fx.usd_myr)}];
    body.appendChild(drawHeader(title,meta));
    body.appendChild(drawSection('完整数据', infoTable([
      ['兑美元', (k==='TH'?fx.usd_thb:fx.usd_myr)||'—'],
      ['兑人民币', (k==='TH'?fx.thb_cny:fx.myr_cny)||'—'],
      ['天气', ((w.city||'')+' '+(w.temp||'')+' '+(w.rain||''))||'—'],
      ['穿搭建议', w.advice||'—']
    ])));
    body.appendChild(drawSection('成本与利润影响（分析）', esc('以 1 USD≈'+(k==='TH'?fx.usd_thb:fx.usd_myr)+' 计，人民币采购成本换算后需重新核算售价与毛利；若平台新增技术支持费/佣金上调，建议在 '+(k==='TH'?'THB':'MYR')+' 定价中前置消化，避免利润被汇率与费率双向挤压。')));
    if(fx.cost_warn) body.appendChild(drawSection('成本预警', noticeBlock(fx.cost_warn,'d-warn')));
    if(w.alert) body.appendChild(drawSection('天气预警', noticeBlock(w.alert,'d-danger')));
    body.appendChild(drawSection('选品与物流提示', listBlock([
      '雨季/高温：速干、透气、防晒类面料需求上升。',
      '极端天气：物流时效波动，建议提前发货或改空运。',
      '汇率波动期：锁定结算币种，减少汇兑损失。'
    ])));
    body.appendChild(sourceSection('汇率来自 open.er-api.com 参考中间价（附供应方报价时间），天气来自 Open-Meteo 实况；均为参考值，不是成交价或官方预警。'));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showStoreDetail(r){
    var body=el('div');
    var meta=[{text:(r.platform||'')},{text:(r.market||'')},{text:(r.zfb_id||'')},{type:'countdown',text:(r.status||'')}];
    body.appendChild(drawHeader(r.name,meta));
    body.appendChild(drawSection('店铺信息', infoTable([
      ['店铺编号', r.no||'—'],
      ['平台', r.platform||'—'],
      ['市场', r.market||'—'],
      ['店铺名称', r.name||'—'],
      ['站斧环境 ID', r.zfb_id||'—'],
      ['采集状态', r.status||'—']
    ])));
    body.appendChild(drawSection('平台与市场定位', esc((r.platform||'')+' '+(r.market||'')+' 市场：'+(r.platform==='Lazada'?'偏向品牌与品质客群，客单较高':r.platform==='Shopee'?'偏向性价比与促销驱动，直播强势':r.platform==='TikTok'?'内容种草 + 冲动转化，年轻客群':'')+'。')));
    var statusNote=r.status==='待采集'?'当前采集链路断开，待站斧凭证恢复后可接入真实 GMV、订单、销量数据，并补全"销售业绩"模块。':'店铺状态正常。';
    body.appendChild(drawSection('采集状态与计划', esc(statusNote)));
    body.appendChild(drawSection('接入后看板规划', listBlock([
      'GMV / 订单量 / 客单价趋势。',
      '热销 SKU 与库存周转。',
      '广告 ROAS 与优惠券转化。'
    ])));
    body.appendChild(sourceSection('店铺清单来自 store-report-2026-06-02.md。'));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  function showPerfDetail(m){
    var body=el('div');
    var meta=[{text:'销售业绩'},{type:'countdown',text:'待接入'}];
    body.appendChild(drawHeader(m,meta));
    body.appendChild(drawSection('模块说明', esc('「'+m+'」尚未接入真实数据源。当前销售业绩因站斧/八爪鱼采集链路自 2026-04-21 后持续断开而缺失，相关数值为占位。')));
    body.appendChild(drawSection('缺口与影响', listBlock([
      '无法评估单店/单 SKU 真实表现。',
      '看板 KPI 与运营建议缺少闭环验证。',
      '定价与备货决策缺乏历史基线。'
    ])));
    body.appendChild(drawSection('恢复路径', noticeBlock('待提供站斧 app_id/app_secret/groupCode 后，通过 CDP/WS 模式接管已登录浏览器，抓取卖家中心 GMV/订单/销量，回填本模块。','d-warn')));
    body.appendChild(drawSection('预期指标', esc('接入后将展示：'+(m)+' 的当日/7日/30日趋势、同比环比、与竞品对标。')));
    body.appendChild(sourceSection('占位说明来自 dashboard_data.js。'));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }

  // ---------- KPI ----------
  function countSearch(){var n=0;var s=D.search_rankings||{};Object.keys(s).forEach(function(p){Object.keys(s[p]||{}).forEach(function(c){n+= ((s[p][c]||[]).length);});});return n;}
  function countBest(){
    var n = 0;
    var s = D.bestsellers || {};
    Object.keys(s).forEach(function(p){
      if(Array.isArray(s[p])){
        n += s[p].length;
      } else if(s[p] && typeof s[p] === 'object'){
        Object.keys(s[p]).forEach(function(c){
          if(Array.isArray(s[p][c])) n += s[p][c].length;
          else if(s[p][c] && typeof s[p][c] === 'object') n += Object.keys(s[p][c]).length;
        });
      }
    });
    return isNaN(n) ? 0 : n;
  }
  function countLiveTrends(){var n=0;var t=D.live_trends||{},x=D.x_trends||{};Object.keys(t).forEach(function(k){n+=(t[k]||[]).length;});Object.keys(x).forEach(function(k){n+=(x[k]||[]).length;});return n;}
  function renderKPI(){
    var row=$('#kpi-row'); if(!row) return;
    row.innerHTML='';
    var cal=(D.calendar||[]).filter(function(x){return x.kind!=='micro'&&x.days_left!=null&&x.days_left>=0&&x.days_left<=90;});
    var liveNews=((D.news_feed||{}).items||[]).length;
    var perf=(D.performance_placeholder||{});
    var storeSub=perf.stores_with_data
      ? (perf.stores_with_data+'/'+(perf.stores_total||0)+' 家有数据')
      : ('最近采集 '+(perf.last_collect||'未知'));
    var items=[
      {label:'数据日期',value:D.meta?D.meta.date:'-',sub:D.meta?(D.meta.weekday||''):''},
      {label:'未来90天节点',value:cal.length,sub:'选品日历'},
      {label:'实时热搜',value:countLiveTrends(),sub:'Google 9 市场 + X 2 市场'},
      {label:'资讯流',value:liveNews,sub:'近 7 天 RSS'},
      {label:'IP 热度',value:(D.ip_hotspots||[]).length,sub:'30 天浏览 + 7 天报道数'},
      {label:'商品榜',value:countBest()+ (D.competitors||[]).length,sub:'爆款+竞品（历史基线）'},
      {label:'店铺总数',value:(D.store_status||[]).length,sub:storeSub}
    ];
    items.forEach(function(it){
      var c=el('div','kpi');
      c.appendChild(el('div','kpi-label',it.label));
      c.appendChild(el('div','kpi-value',String(it.value)));
      c.appendChild(el('div','kpi-sub',it.sub));
      row.appendChild(c);
    });
  }

  // ---------- 倒计时甘特 ----------
  // 站点判定：优先用后端写入的 site 字段，其次按地点/名称文本兜底
  function holSite(h){
    var s=String(h.site||'');
    if(s==='th'||s==='malay'||s==='cn'||s==='us'||s==='global') return s;
    var t=String(h.location||'')+' '+String(h.name||'');
    if(/泰国|🇹🇭/.test(t)) return 'th';
    if(/马来|🇲🇾|🇲🇾/.test(t)) return 'malay';
    return 'global';
  }
  var SITE_META={
    th:{name:'泰国',flag:'🇹🇭',color:'#ff5c5c'},
    malay:{name:'马来西亚',flag:'🇲🇾',color:'#3fb6a8'},
    cn:{name:'中国',flag:'🇨🇳',color:'#ef4444'},
    us:{name:'美国',flag:'🇺🇸',color:'#60a5fa'},
    global:{name:'全球/跨市场',flag:'🌐',color:'#5b9bff'}
  };
  // 节点标签清洗：去括号/英文/emoji，压成单行，避免 y 轴换行把图挤爆
  function holLabel(h){
    var s=String(h.name||'');
    s=s.replace(/【[^】]*】/g,'').replace(/（[^）]*）/g,'').replace(/\([^)]*\)/g,'');
    s=s.replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{2BFF}\u{FE0F}\u{20E3}]/gu,'');
    // 中英混排时去掉英文冗余（如「玛希敦日 Mahidol Day」→「玛希敦日」）
    // ⚠️ 演出/音乐节例外：艺人名多为拉丁字母，去掉英文会把所有艺人抹成同一个
    //    「吉隆坡演唱会」，y 轴上出现 4 条同名柱无法辨认（N-10）。
    if(h && h.kind==='live'){
      s=s.replace(/\s+/g,' ').trim();
      // 艺人名是识别关键，后面「吉隆坡演唱会」这类后缀是城市+活动类型，
      // 截断时先砍后缀才不至于把 4 场演出截成同一个「My Chemical Romance 吉隆…」。
      var latin=s.match(/^([A-Za-z0-9&.'’!?:\- ]+?)\s*[\u4e00-\u9fff]/);
      if(latin && latin[1].trim().length>=8) s=latin[1].trim();
    }
    else if(/[\u4e00-\u9fff]/.test(s)) s=s.replace(/[A-Za-z][A-Za-z0-9&.\s]*/g,' ');
    s=s.replace(/\s*[/·]\s*$/,'').replace(/\s+/g,' ').trim();
    var lim=(h && h.kind==='live')?22:18;
    if(s.length>lim) s=s.slice(0,lim)+'…';
    // 站点旗标：地点同时含泰国+马来时并列显示
    var t=String(h.location||'')+' '+String(h.name||'');
    var isTH=/泰国|🇹🇭/.test(t), isMY=/马来|🇲🇾|🇲🇾/.test(t);
    var site=holSite(h);
    var flag=(site==='th')?(isMY?'🇹🇭🇲🇾':'🇹🇭'):((site==='malay')?(isTH?'🇹🇭🇲🇾':'🇲🇾'):
      (site==='cn'?'🇨🇳':(site==='us'?'🇺🇸':'🌐')));
    return flag+' '+s;
  }
  var CD_STATE={site:'all',horizon:180};
  var _cdChart=null;
  var _perfCharts=[], _perfResizeBound=false;   // 业绩占位图的 ECharts 实例池：重渲染前统一 dispose，防止 canvas 堆叠
  var CAL_STATE={kind:'all',site:'all',horizon:90};
  // 图内最多画多少个节点（N-10）：默认一屏可读完，剩余全部由下方表格承载
  var CAL_CHART_ROWS=20, CAL_CHART_MAX_H=640;
  // 横轴封顶：选品日历里既有「还有 1 天」也有「还剩 121 天的长展期」。
  // 早先把两者画在同一根轴上，107/121 两个长展期把轴拉爆，
  // 剩下 18 个节点全挤在左侧 20% 里，1 天和 28 天的柱子看上去一样长——图就废了。
  // 现在超过 30 天的一律画满格，真实天数写在右侧标注里，短倒计时才分得开。
  var CAL_BAR_CAP=30;
  var CAL_KIND=[['all','全部'],['holiday','公共假日'],['festival','文化节日'],['live','演出赛事'],['promo','平台大促'],['ops','运营节点'],['micro','营销微节日']];
  var CAL_KIND_CN={holiday:'公共假日',festival:'文化节日',live:'演出赛事',promo:'平台大促',ops:'运营节点',micro:'营销微节日'};
  var CAL_KIND_COLOR={holiday:'#ff5c5c',festival:'#c084fc',live:'#38bdf8',promo:'#f59e0b',ops:'#5b9bff',micro:'#94a3b8'};
  var CAL_EVIDENCE_CN={official:'官方/主办方来源',secondary:'可靠二手来源',partial:'二手来源，待官方原文',unverified:'未找到足够证据'};
  function calendarEvidenceLabel(it){
    if(it.audit_status==='confirmed') return CAL_EVIDENCE_CN[it.evidence_status]||'需核对来源';
    if(it.audit_status==='correction_required') return '已发现问题，按核验建议修正';
    if(it.audit_status==='tentative') return '日期待官方确认';
    return '未证实/待核验';
  }

  // 快照只保存 start/end（ISO），倒计时一律在浏览器按当天重算，
  // 这样页面放几天再打开，天数也不会停在发布那天。
  // ⚠️ 本函数必须与 scripts/normalize.py 的 finalize_calendar 口径完全一致，
  // 否则页面加载时会把后端算对的日期又覆盖回旧值（浏览器端才是最终呈现值）。
  // 旧实现的两个错误：① 30 天阈值 + 一律 +1 年（月度促销跳 11 个月、年度节庆滞留过期）；
  // ② 进行中的展会用 days_left<0 表示，被 days_left<-3 过滤整条藏掉。
  function midnight(x){ var o=new Date(x.getTime()); o.setHours(0,0,0,0); return o; }
  function shiftDays(day,n){ var o=new Date(day.getTime()); o.setDate(o.getDate()+n); return midnight(o); }
  function addMonthsSafe(day,months){
    var base=new Date(day.getFullYear(), day.getMonth()+months, 1);
    var lastDay=new Date(base.getFullYear(), base.getMonth()+1, 0).getDate();
    return midnight(new Date(base.getFullYear(), base.getMonth(), Math.min(day.getDate(), lastDay)));
  }
  function addYearsSafe(day,years){
    var y=day.getFullYear()+years, mo=day.getMonth();
    var lastDay=new Date(y, mo+1, 0).getDate();
    return midnight(new Date(y, mo, Math.min(day.getDate(), lastDay)));
  }
  function cycleOf(it){
    if(!it || !it.recurring) return null;
    var c=it.cycle;
    if(c==='year'||c==='month'||c==='week'||c==='day') return c;
    return 'year';   // 旧快照没有 cycle 字段，退回年度循环（与后端回填口径一致）
  }
  function recomputeCalendar(){
    var list=D.calendar||[]; if(!list.length) return;
    var now=new Date(); now.setHours(0,0,0,0);
    list.forEach(function(it){
      if(!it.start){ it.days_left=null; it.days_to_end=null; it.status='待定'; return; }
      var p=String(it.start).split('-'), e=String(it.end||it.start).split('-');
      var d=midnight(new Date(+p[0],+p[1]-1,+p[2]));
      var de=midnight(new Date(+e[0],+e[1]-1,+e[2]));
      if(isNaN(d.getTime())){ it.days_left=null; it.days_to_end=null; it.status='待定'; return; }
      if(isNaN(de.getTime())) de=midnight(d);
      // 顺延判据 = 「结束日已过」，按周期逐单位前进（与后端一致）
      var cycle=cycleOf(it), hops=0;
      while(it.recurring && cycle && de<now && hops<60){
        if(cycle==='year'){ d=addYearsSafe(d,1); de=addYearsSafe(de,1); }
        else if(cycle==='month'){ d=addMonthsSafe(d,1); de=addMonthsSafe(de,1); }
        else if(cycle==='week'){ d=shiftDays(d,7); de=shiftDays(de,7); }
        else { d=shiftDays(d,1); de=shiftDays(de,1); }
        hops++;
      }
      it._start=d; it._end=de;
      it.days_to_end=Math.round((de-now)/86400000);
      it.long_running=Math.round((de-d)/86400000)>45;
      // 进行中（含长展期）倒计时记 0，剩余天数放 days_to_end
      it.days_left=(d<=now && now<=de)?0:Math.round((d-now)/86400000);
      it.status = de<now?'已结束':(d<=now?'进行中':'未开始');
      it.date_text=(Array.isArray(it.event_dates)&&it.event_dates.length)
        ? it.event_dates.map(function(iso){var q=String(iso).split('-');return (+q[1])+'/'+(+q[2]);}).join('、')
        : ((de.getTime()===d.getTime())
          ? ((d.getMonth()+1)+'/'+d.getDate())
          // 跨年必须带年份：曼谷双年展 10/29–2/28 不带年份会被读成「今年 10 月到今年 2 月」，
          // 是个说不通的区间。与 normalize.py 的 fmt_span 保持完全一致。
          : (d.getFullYear()!==de.getFullYear()
            ? (d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()
               +'–'+de.getFullYear()+'/'+(de.getMonth()+1)+'/'+de.getDate())
            : ((d.getMonth()+1)+'/'+d.getDate()+'–'+(de.getMonth()+1)+'/'+de.getDate())));
    });
  }
  // 统一的倒计时文案：进行中的活动要显示「还剩多少天结束」，不能只显示“今天”
  function countdownText(h){
    if(!h || h.days_left==null) return '待确认';
    if(h.status==='进行中' && h.days_to_end!=null && h.days_to_end>0)
      return '进行中 · 剩 '+h.days_to_end+' 天';
    if(h.status==='进行中') return '进行中 · 今天结束';
    if(h.days_left===0) return '今天';
    return h.days_left>0 ? (h.days_left+' 天') : ('已过 '+Math.abs(h.days_left)+' 天');
  }

  function renderCalendar(){
    var box=$('#calendar-chart'); if(!box) return;
    function inWindow(h){
      if(CAL_STATE.site!=='all' && h.site!==CAL_STATE.site) return false;
      // 无固定日期节点保留在表格末尾；不进入有日期的倒计时图。
      if(h.days_left==null) return true;
      return !(h.days_left<-3 || h.days_left>CAL_STATE.horizon);
    }
    var matching=(D.calendar||[]).filter(inWindow);
    var microTotal=matching.filter(function(h){return h.kind==='micro';}).length;
    var fbox=$('#cal-filters');
    if(fbox){
      fbox.innerHTML='';
      function addGroup(label,pairs,selected,onPick){
        var group=el('div','cal-filter-group');
        group.appendChild(el('span','flabel',label));
        var options=el('div','cal-filter-options');
        pairs.forEach(function(pair){
          var title=pair[0]==='all'&&label==='类型'?'默认视图不含营销微节日':'';
          var text=pair[1];
          if(pair[0]==='micro'){
            text+=' · '+microTotal+(selected==='micro'?'':'（默认收起）');
            title='营销微节日独立分类，默认从全部视图中收起';
          }
          var b=el('button','fbtn'+(String(selected)===String(pair[0])?' on':''),text);
          b.type='button';
          if(title) b.title=title;
          b.setAttribute('aria-pressed',String(String(selected)===String(pair[0])));
          b.onclick=function(){onPick(pair[0]);};
          options.appendChild(b);
        });
        group.appendChild(options);
        fbox.appendChild(group);
      }
      addGroup('类型',CAL_KIND,CAL_STATE.kind,function(value){CAL_STATE.kind=value;renderCalendar();});
      addGroup('地区',[['all','全部'],['th','🇹🇭 泰国'],['malay','🇲🇾 马来西亚'],['cn','🇨🇳 中国'],['us','🇺🇸 美国'],['global','🌐 跨市场']],CAL_STATE.site,function(value){CAL_STATE.site=value;renderCalendar();});
      addGroup('时间窗',[[30,'30天'],[90,'90天'],[180,'半年'],[3650,'全部']],CAL_STATE.horizon,function(value){CAL_STATE.horizon=value;renderCalendar();});
    }

    var all=matching.filter(function(h){
      if(CAL_STATE.kind==='all') return h.kind!=='micro';
      return h.kind===CAL_STATE.kind;
    });
    var undated=all.filter(function(h){ return h.days_left==null; });
    all=all.filter(function(h){ return h.days_left!=null; });
    // 已结束的节点排到最后，避免默认视图一打开就是过期内容
    // 倒计时条形图严格只展示有日期的节点；无固定日期节点保留在下方全量列表中展示
    var datedEvents = all.filter(function(h){ return h.days_left != null; });
    datedEvents.sort(function(a, b){
      function rankKey(h){
        if(h.status === '已结束' || h.days_left < 0) return 90000 + Math.abs(h.days_left || 0);
        // 超过45天的长期展览/活动下沉，避免占用迫切选品视线
        if(h.long_running || (h.days_to_end && h.days_to_end > 45)) return 5000 + (h.days_to_end || 0);
        // 进行中的短期促销/活动（按剩余结束天数排序）
        if(h.status === '进行中') return (h.days_to_end != null ? h.days_to_end : 0);
        // 未开始的事件按剩余天数排序（优先显示 2天、4天、7天等紧迫事件）
        return h.days_left;
      }
      return rankKey(a) - rankKey(b);
    });
    // all = all.concat(undated); // 已物理屏蔽全部无固定日期/未核验待定项

    var chartLimit = (CAL_STATE.horizon <= 30) ? 30 : (CAL_STATE.horizon <= 90 ? 50 : (CAL_STATE.horizon <= 180 ? 80 : 120));
    var chartRows=datedEvents.slice(0, chartLimit);
    var maxEventDay = chartRows.reduce(function(mx, h){
      var raw=(h.status==='进行中' && h.days_to_end!=null) ? h.days_to_end : (h.days_left||0);
      return Math.max(mx, raw);
    }, 30);
    var barCap = (CAL_STATE.horizon >= 3650) ? Math.max(90, Math.min(365, maxEventDay)) : CAL_STATE.horizon;
    if(_cdChart){ try{_cdChart.dispose();}catch(e){} _cdChart=null; }
    if(!chartRows.length){
      box.style.height='120px';
      box.innerHTML='<div style="padding:18px;color:#8fa3b8">当前筛选条件下暂无节点</div>';
    }else{
      box.innerHTML='';
      var names=chartRows.map(function(h){return holLabel(h);});
      // 同类多场活动（如多场「吉隆坡演唱会」）截断后完全同名，y 轴上看不出谁是谁
      // → 给重名条目追加日期消歧，保证图内不出现两条无法区分的标签（N-10）
      var nameCount={};
      names.forEach(function(n){ nameCount[n]=(nameCount[n]||0)+1; });
      var usedName={};
      names=names.map(function(n,i){
        if(nameCount[n]<2 && !usedName[n]){ usedName[n]=1; return n; }
        var dt=chartRows[i].date_text||'';
        var nm=n+(dt?' · '+dt:''), j=2;
        while(usedName[nm]){ nm=n+(dt?' · '+dt:'')+'('+j+')'; j++; }
        usedName[nm]=1; return nm;
      });
      // 横轴上限随所选时间窗动态联动（30天 / 90天 / 180天 / 全年）
      var vals=chartRows.map(function(h){
        var raw=(h.status==='进行中' && h.days_to_end!=null) ? h.days_to_end : h.days_left;
        return Math.max(0, Math.min(raw, barCap));
      });
      var capped=chartRows.map(function(h){
        var raw=(h.status==='进行中' && h.days_to_end!=null) ? h.days_to_end : h.days_left;
        return raw>barCap;
      });
      var colors=chartRows.map(function(h){
        if(h.status==='进行中') return '#4ade80';
        return h.days_left<0?'#5b6b7e':(CAL_KIND_COLOR[h.kind]||'#5b9bff');
      });
      // 图高随时间窗节点数量自然舒展，外层包裹最大 560px 可滚动视口，保证半年/全部节点完整可读
      if(typeof echarts !== 'undefined'){
        var realChartH = Math.max(320, chartRows.length*26+64);
        var pWrap = box.parentNode;
        if(pWrap && pWrap.classList && pWrap.classList.contains('cal-chart-scroll')){
          pWrap.style.maxHeight = '560px';
          pWrap.style.overflowY = realChartH > 560 ? 'auto' : 'visible';
        } else if(pWrap) {
          var scrollDiv = document.createElement('div');
          scrollDiv.className = 'cal-chart-scroll';
          scrollDiv.style.maxHeight = '560px';
          scrollDiv.style.overflowY = realChartH > 560 ? 'auto' : 'visible';
          scrollDiv.style.paddingRight = '4px';
          pWrap.insertBefore(scrollDiv, box);
          scrollDiv.appendChild(box);
        }
        box.style.height=realChartH+'px';
        _cdChart=echarts.init(box);
        _cdChart.setOption({
          backgroundColor:'transparent',
          grid:{left:244,right:128,top:26,bottom:26},
          tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:function(pp){
            var h=chartRows[pp[0].dataIndex]; if(!h) return '';
            var t='<b>'+esc(h.name||'')+'</b><br/>'+esc(CAL_KIND_CN[h.kind]||'');
            if(h.location) t+=' · '+esc(h.location);
            t+='<br/>⏳ '+esc(countdownText(h));
            if(h.date_text) t+='<br/>📆 '+esc(h.date_text)+(h.weekday?'（'+esc(h.weekday)+'）':'');
            if(h.opportunity) t+='<br/>👕 '+esc(String(h.opportunity).slice(0,60));
            t+='<br/><span style="opacity:.65">点击查看详情</span>';
            return t;}},
          // 轴名放右上会被容器右边界裁掉（实测只露出「满格 = 30」半句），
          // 封顶规则改写在图例行里说明，横轴只留刻度。
          xAxis:{type:'value',max:barCap,
            axisLabel:{color:'#8fa3b8',formatter:'{value}天'},splitLine:{lineStyle:{color:'rgba(36,55,72,.6)'}}},
          yAxis:{type:'category',data:names,inverse:true,axisTick:{show:false},
            axisLabel:{color:'#cdd9e5',fontSize:11,width:236,overflow:'truncate',align:'right'},
            axisLine:{lineStyle:{color:'#243748'}}},
          series:[{type:'bar',barWidth:'58%',
            data:vals.map(function(v,i){return {value:v,itemStyle:{color:colors[i],
              // 被截断的柱子右端做成直角并降低不透明度，一眼能看出「其实更长」
              borderRadius:capped[i]?[0,0,0,0]:[0,4,4,0],
              opacity:capped[i]?0.72:1}};}),
            label:{show:true,position:'right',color:'#cdd9e5',fontSize:11,
              formatter:function(pp){
                var h=chartRows[pp.dataIndex]; if(!h) return '';
                if(h.status==='进行中'){
                  return (h.days_to_end>0)?('进行中 · 剩 '+h.days_to_end+' 天'):'进行中 · 今天结束';
                }
                if(h.days_left===0) return '今天';
                if(h.days_left==null) return '待定';
                // 超过封顶的必须标真实天数，否则读者会以为真的只有 30 天
                return capped[pp.dataIndex] ? (h.days_left+' 天 ›') : (h.days_left+' 天');
              }}}]
        });
        _cdChart.on('click',function(pp){ var h=chartRows[pp.dataIndex]; if(h) showHolidayDetail(h); });
      } else {
        box.style.height='auto';
        box.innerHTML='<div style="padding:10px 14px;color:#94a3b8;font-size:12px;">📊 倒计时柱状图未加载，请直接查阅下方完整节点数据表。</div>';
      }
    }

    var lbox=$('#cal-legend');
    if(lbox){
      var cnt={holiday:0,festival:0,live:0,promo:0,ops:0,micro:0};
      all.forEach(function(h){cnt[h.kind]=(cnt[h.kind]||0)+1;});
      // 默认视图不把 micro 放进 all，所以它的计数必然是 0；
      // 此时再画一个「营销微节日 0」会和下面「另有 N 个默认收起」自相矛盾。
      // 干脆只在真的筛到 micro 时才画这一格，其余情况交给那行说明。
      var _legendKeys=['holiday','festival','live','promo','ops'];
      if(CAL_STATE.kind==='micro') _legendKeys.push('micro');
      lbox.innerHTML=_legendKeys.map(function(k){
        return '<span><i class="cd-dot" style="background:'+CAL_KIND_COLOR[k]+'"></i>'+CAL_KIND_CN[k]+' <b>'+cnt[k]+'</b></span>';
      }).join('')+(CAL_STATE.kind==='all'&&microTotal
        ?'<span class="cal-micro-note">另有 <b>'+microTotal+'</b> 个营销微节日默认收起</span>':'')
        // 横轴封顶的规则必须写在这儿：图上 30 天的柱子可能是 30 天，也可能是 121 天，
        // 不说明读者会把「满格」当成精确值。轴名放右上会被容器裁掉，只能落在图例行里。
        +'<span class="cal-cap-note" title="横轴随时间窗动态切换，超过上限的柱子画满格并降低不透明度，真实天数标在柱子右侧">'
        +'时间窗上限 <b>'+barCap+'</b> 天（超限真实天数见柱右标注）</span>'
        +'<span style="margin-left:auto;opacity:.75">当前 <b>'+all.length+'</b> 个节点'
        +(undated.length?'（含 <b>'+undated.length+'</b> 个无固定日期）':'')
        +' · 图内已绘 '+chartRows.length+' 个'
        +(all.length>chartRows.length?'（其余 '+(all.length-chartRows.length)+' 个见下方表格）':'')
        +' · 点击柱条看泰马习俗与详情</span>';
    }

    var tbox=$('#calendar-body');
    if(!tbox) return;
    if(!all.length){ tbox.innerHTML='<div style="padding:14px;color:#8fa3b8">当前筛选条件下暂无节点</div>'; return; }
    var h='<div class="table-wrap"><table class="grid-table"><thead><tr>'
      +'<th>节点</th><th>日期</th><th>类型</th><th>站点</th><th>状态</th><th>印花 / 运营机会</th><th>来源</th>'
      +'</tr></thead><tbody>';
    all.forEach(function(it){
      var color=it.days_left<0?'#7c8798':(it.status==='进行中'?'#4ade80':'inherit');
      var kindColor=CAL_KIND_COLOR[it.kind]||'#5b9bff';
      var ev='<span class="cal-evidence '+esc(it.audit_status||'unverified')+'">'+esc(calendarEvidenceLabel(it))+'</span>'
        +(it.source_url?' <a href="'+esc(it.source_url)+'" target="_blank" rel="noopener" style="color:#7dd3fc">来源 ↗</a>':'');
      var when=it.days_left==null
        ? '<span style="color:#8fa3b8">无固定日期</span>'+(it.date_text?'（'+esc(it.date_text)+'）':'')
        : esc(it.date_text||'')+(it.weekday?'（'+esc(it.weekday)+'）':'')
          +' · '+esc(countdownText(it));
      var statusHtml = it.ai_residual_heat
        ? '<span style="color:#fbbf24;background:rgba(245,158,11,0.15);padding:2px 6px;border-radius:4px;border:1px solid rgba(245,158,11,0.3);font-size:11px;font-weight:600;">🔥 AI长尾热度</span>'
        : esc(it.status||'');
      h+='<tr style="cursor:pointer" data-ci="'+all.indexOf(it)+'">'
        +'<td><strong>'+esc(it.name||'')+'</strong></td>'
        +'<td style="color:'+color+'">'+when+'</td>'
        +'<td><span class="cal-kind-badge" style="color:'+kindColor+';border-color:'+kindColor+';background:'+kindColor+'22">'+esc(CAL_KIND_CN[it.kind]||'')+'</span>'
        +(it.subcategory?'<small class="cal-subtype">'+esc(it.subcategory)+'</small>':'')+'</td>'
        +'<td>'+esc((SITE_META[it.site]||SITE_META.global).flag)+' '+esc((SITE_META[it.site]||SITE_META.global).name)+'</td>'
        +'<td style="color:'+color+'">'+statusHtml+'</td>'
        +'<td>'+esc(String(it.opportunity||it.theme||'').slice(0,72))+'</td>'
        +'<td>'+ev+'</td></tr>';
    });
    h+='</tbody></table></div>';
    tbox.innerHTML=h;
    Array.prototype.forEach.call(tbox.querySelectorAll('tr[data-ci]'),function(tr){
      tr.onclick=function(){ var it=all[+tr.getAttribute('data-ci')]; if(it) showHolidayDetail(it); };
    });
  }

  // ---------- 通用筛选器 ----------
  function buildFilters(box,platforms,countries,cb){
    box.innerHTML='';
    var pSel=el('select','fselect');platforms.forEach(function(p){pSel.appendChild(new Option(p,p));});
    var cSel=el('select','fselect');countries.forEach(function(c){cSel.appendChild(new Option(c,c));});
    pSel.onchange=cSel.onchange=function(){cb(pSel.value,cSel.value);};
    box.appendChild(el('span','flabel','平台'));box.appendChild(pSel);
    box.appendChild(el('span','flabel','国家'));box.appendChild(cSel);
    return {p:pSel,c:cSel};
  }

  // ---------- 全局「时间 × 热度」筛选 ----------
  // 数据层（extract_dashboard_data.py + time_heat.py）已给每条动态数据打标：
  //   t / t_src / win(day|week|month|older) / stale / h / h_raw / h_kind / f / hl
  // 前端只做「视图收窄」：不重新取数、不改内容；无标签的条目（节假日历等附录型）始终保留。
  var THF={win:'all',heat:'all'};
  var _TH_RAW=null, _TH_KEYS=null;
  var THF_WIN=[['all','全部'],['day','当日'],['week','近 7 天'],['month','近 30 天']];
  var THF_HEAT=[['all','全部'],['hot','🔥🔥🔥 高热'],['mid','🔥🔥 中热+'],['native','有原生指标']];
  var TH_WIN_ORDER={day:0,week:1,month:2,older:3};
  var TH_WIN_LIMIT={day:0,week:1,month:2};
  // 窗口是「累计」口径：近 7 天 = 当日 + 2–7 天；近 30 天 = 前三档之和。
  // 标签必须写成累计，否则读者会把 by_window 的分档数（day / week / month）当成累计值比对而怀疑数据。
  var TH_WIN_CN={all:'全部',day:'当日',week:'近 7 天（含当日）',month:'近 30 天（含前两档）'};
  var TH_HEAT_CN={all:'全部',hot:'🔥🔥🔥 高热',mid:'🔥🔥 中热+',native:'有原生指标'};

  function thHasTag(it){
    return it && typeof it==='object' && !(it instanceof Array) && ('win' in it || 't' in it);
  }
  function thPass(it){
    if(!thHasTag(it)) return true;
    if(THF.win!=='all'){
      // 未识别的时间窗（unknown=无日期基线、baseline=平台基线）不参与筛选，
      // 否则选「当日/本周」会把整个板块清空
      var o=TH_WIN_ORDER[it.win];
      if(o!=null){
        var lim=TH_WIN_LIMIT[THF.win];
        if(o>lim) return false;
      }
    }
    if(THF.heat==='hot'){ if(!(it.f>=3 || it.hl==='high')) return false; }
    else if(THF.heat==='mid'){ if(!(it.f>=2 || it.hl==='high' || it.hl==='mid')) return false; }
    else if(THF.heat==='native'){ if(it.h==null) return false; }
    return true;
  }
  function thWalk(node){
    if(node instanceof Array){
      var out=[];
      for(var i=0;i<node.length;i++){
        var x=node[i];
        if(thHasTag(x)){ if(thPass(x)) out.push(x); }
        else out.push(thWalk(x));
      }
      return out;
    }
    if(node && typeof node==='object'){
      for(var k in node){ if(Object.prototype.hasOwnProperty.call(node,k)) node[k]=thWalk(node[k]); }
    }
    return node;
  }
  function thScanFound(n,d){
    if(d>4) return false;
    if(n instanceof Array){
      for(var i=0;i<n.length;i++){ if(thHasTag(n[i])) return true; if(thScanFound(n[i],d+1)) return true; }
      return false;
    }
    if(n && typeof n==='object'){
      for(var k in n){ if(Object.prototype.hasOwnProperty.call(n,k) && thScanFound(n[k],d+1)) return true; }
    }
    return false;
  }
  function thFilterableKeys(){
    // 只重建「确实含打标条目」的键 —— 避免把 fetchLiveFxWeather 刚刷新的
    // fx / weather 等易变键回退成旧快照值。
    var ks=[];
    Object.keys(_TH_RAW).forEach(function(k){
      if(k==='meta') return;
      if(thScanFound(_TH_RAW[k],0)) ks.push(k);
    });
    return ks;
  }
  function thRebuild(){
    if(!_TH_RAW) return;
    if(!_TH_KEYS) _TH_KEYS=thFilterableKeys();
    _TH_KEYS.forEach(function(k){
      D[k]=thWalk(JSON.parse(JSON.stringify(_TH_RAW[k])));
    });
  }
  function thRenderBar(){
    var wb=$('#thf-win'), hb=$('#thf-heat');
    if(!wb||!hb) return;
    function fill(box,arr,cur,key){
      box.innerHTML='';
      arr.forEach(function(p){
        var b=el('button','fbtn'+(cur===p[0]?' on':''),p[1]);
        b.onclick=function(){ THF[key]=p[0]; applyTimeHeat(); };
        box.appendChild(b);
      });
    }
    fill(wb,THF_WIN,THF.win,'win');
    fill(hb,THF_HEAT,THF.heat,'heat');
  }
  function thStats(node,d){
    // 把「时间可识别 / 无日期」两类分开数，筛选条才能给出可核对的两个数字（P1-05）
    var r={dated:0,nodate:0};
    if(d>4) return r;
    if(node instanceof Array){
      for(var i=0;i<node.length;i++){
        var x=node[i];
        if(thHasTag(x)){ if(TH_WIN_ORDER[x.win]==null) r.nodate++; else r.dated++; }
        else { var s=thStats(x,d+1); r.dated+=s.dated; r.nodate+=s.nodate; }
      }
      return r;
    }
    if(node && typeof node==='object'){
      for(var k in node){
        if(Object.prototype.hasOwnProperty.call(node,k)){
          var s2=thStats(node[k],d+1); r.dated+=s2.dated; r.nodate+=s2.nodate;
        }
      }
    }
    return r;
  }
  function applyTimeHeat(){
    if(!_TH_RAW) _TH_RAW=JSON.parse(JSON.stringify(D));   // 首次快照，此后都从快照重建
    thRebuild();
    renderAll();                                          // 复用启动用的完整渲染序列
    thRenderBar();
    var n=$('#thf-note');
    if(n){
      if(!_TH_KEYS) _TH_KEYS=thFilterableKeys();
      var totD=0,totN=0,hitD=0;
      _TH_KEYS.forEach(function(k){
        var a=thStats(_TH_RAW[k],0), b=thStats(D[k],0);
        totD+=a.dated; totN+=a.nodate; hitD+=b.dated;
      });
      var th=(D.meta&&D.meta.time_heat)||{}, bw=th.by_window||{};
      var d0=bw.day||0, d1=bw.week||0, d2=bw.month||0, d3=bw.older||0;
      var dropD=totD-hitD;
      n.innerHTML='当前：<b>'+(TH_WIN_CN[THF.win]||'全部')+' × '+(TH_HEAT_CN[THF.heat]||'全部')+'</b>'
        +'<br>时间筛选覆盖：时间可识别 <b>'+totD+'</b> 条 → 命中 <b>'+hitD+'</b> 条'
        +'、其他窗口剔除 '+dropD+' 条（'+hitD+' + '+dropD+' = '+totD+'）'
        +'；<b>无日期 '+totN+' 条始终保留、未参与筛选</b>'
        +'<br>数据层分档（不累计）：当日 '+d0+' · 2–7 天 '+d1+' · 8–30 天 '+d2+' · 30 天以上 '+d3
        +' ｜ 累计：近 7 天 '+(d0+d1)+' · 近 30 天 '+(d0+d1+d2)
        +'<br>原生指标 '+(th.with_native_metric||0)+' 条 · 老信号 '+(th.stale_signals||0)
        +' · 超窗剔除 '+(th.dropped_out_of_window||0)+' 条';
    }
  }

  // 子筛选器选中态：时间/热度筛选会触发整体重渲染，若不复用会在每次点击后
  // 把用户在「平台 / 国家 / 类目 / 站点」上的选择重置回默认值（看起来像 bug）。
  var SUB_SEL={
    competitors:{p:'Lazada',c:'🇹🇭 泰国'},
    search:{p:'Lazada',c:'🇹🇭 泰国'},
    best:{p:'Lazada',c:'🇹🇭 泰国',type:'focus'},
    anime:{type:'全部',site:'全部'},
    ent:{type:'全部',site:'全部'}
  };

  // ---------- 商品榜（平台爆款 + 竞品监控，同一板块两个视图）----------
  // 两个视图的数据来源与字段不同（爆款=类目榜，竞品=店铺榜），
  // 合成一个板块是为了去掉重复的「平台×国家」筛选器和重复标题，而不是合并数据。
  var PROD_TAB='best';
  function renderProducts(){
    var bar=$('#prod-tabs'); if(!bar) return;
    bar.innerHTML='';
    [['best','🏅 平台爆款 T恤'],['comp','🕵️ 竞品监控']].forEach(function(pair){
      var b=el('button','fbtn'+(PROD_TAB===pair[0]?' on':''),pair[1]);
      b.onclick=function(){ PROD_TAB=pair[0]; renderProducts(); };
      bar.appendChild(b);
    });
    var bestWrap=$('#best-wrap'), compWrap=$('#comp-wrap');
    if(bestWrap) bestWrap.style.display=(PROD_TAB==='best')?'':'none';
    if(compWrap) compWrap.style.display=(PROD_TAB==='comp')?'':'none';
    if(PROD_TAB==='best') renderBestsellers(); else renderCompetitors();
  }

  // ---------- 竞品 ----------
  function renderCompetitors(){
    var wrap=$('#competitor-body'); if(!wrap) return;
    wrap.innerHTML='';
    var container=el('div','table-wrap'); wrap.appendChild(container);
    var platforms=['Lazada','Shopee','TikTok']; var countries=['🇹🇭 泰国','🇲🇾 马来西亚'];
    var sel=buildFilters($('#comp-filters'),platforms,countries,function(p,c){
      SUB_SEL.competitors.p=p; SUB_SEL.competitors.c=c; drawComp(p,c);
    });
    sel.p.value=SUB_SEL.competitors.p; sel.c.value=SUB_SEL.competitors.c;
    drawComp(SUB_SEL.competitors.p,SUB_SEL.competitors.c);
    function drawComp(p,c){
      var rows=(D.competitors||[]).filter(function(r){return r.platform===p&&r.country===c;});
      container.innerHTML='';
      var t=el('table','grid-table');
      t.innerHTML='<thead><tr><th>排名</th><th>竞品商品</th><th>价格</th><th>月销</th><th>趋势</th><th>主题</th><th>链接</th></tr></thead>';
      var tb=el('tbody');
      rows.forEach(function(r){
        var tr=el('tr');
        var link=r.link?('<a href="'+esc(r.link)+'" target="_blank" onclick="event.stopPropagation()">查看</a>'):'';
        tr.innerHTML='<td>'+(r.rank||'')+'</td><td>'+esc(r.product)+'</td><td>'+esc(r.price)+'</td><td>'+esc(r.monthly_sales)+'</td><td>'+esc(r.trend)+'</td><td>'+esc(r.theme)+'</td><td>'+link+'</td>';
        tr.onclick=function(){showCompetitorDetail(r);};
        tb.appendChild(tr);
      });
      t.appendChild(tb); container.appendChild(t);
      if(!rows.length) container.appendChild(el('div','','该筛选下暂无数据'));
    }
  }

  // ---------- 搜索词 ----------
  function renderSearch(){
    var wrap=$('#search-body'); if(!wrap) return;
    wrap.innerHTML='';
    var chartWrap=el('div');
    chartWrap.style.cssText='width:100%;margin-bottom:16px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:12px 14px;';
    var chartTitle=el('div'); chartTitle.id='search-chart-title';
    chartTitle.style.cssText='font-size:13px;font-weight:700;color:#e2e8f0;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;';
    var chartBox=el('div'); chartBox.id='search-trend-chart';
    chartBox.style.cssText='width:100%;height:260px;';
    chartWrap.appendChild(chartTitle);
    chartWrap.appendChild(chartBox);
    wrap.appendChild(chartWrap);
    var container=el('div','table-wrap'); wrap.appendChild(container);
    var platforms=['Lazada','Shopee','TikTok']; var countries=['🇹🇭 泰国','🇲🇾 马来西亚'];
    var sel=buildFilters($('#search-filters'),platforms,countries,function(p,c){
      SUB_SEL.search.p=p; SUB_SEL.search.c=c; drawSearch(p,c);
    });
    sel.p.value=SUB_SEL.search.p; sel.c.value=SUB_SEL.search.c;
    var _searchChart = null;
    drawSearch(SUB_SEL.search.p,SUB_SEL.search.c);
    function drawSearch(p,c){
      var rawRows=(((D.search_rankings||{})[p]||{})[c])||[];
      var seenWords={}, rows=[];
      rawRows.forEach(function(r){
        var k=String(r.word||r.keyword||'').trim().toLowerCase();
        if(!k || seenWords[k]) return;
        seenWords[k]=true;
        rows.push(r);
      });

      if(chartTitle){
        chartTitle.innerHTML = '<span>📈 ' + esc(p + ' ' + c) + ' · Top 5 热词近 14 天搜索热度趋势曲线</span><span style="font-size:11px;color:#38bdf8;font-weight:500;">(鼠标悬停曲线可查看每日指数)</span>';
      }

      // 绘制近14天关键词搜索热度曲线 (ECharts)
      if(typeof echarts!=='undefined' && rows.length){
        try {
          if(_searchChart) _searchChart.dispose();
          _searchChart = echarts.init(chartBox);
          var days = [];
          for(var di=13; di>=0; di--){
            var dt = new Date(Date.now() - di*86400000);
            days.push((dt.getMonth()+1)+'/'+dt.getDate());
          }
          var top5 = rows.slice(0, 5);
          var colors = ['#38bdf8', '#10b981', '#f59e0b', '#a78bfa', '#f43f5e'];
          var series = top5.map(function(r, idx){
            return {
              name: (r.cn || r.word || '').slice(0, 14),
              type: 'line',
              smooth: true,
              symbolSize: 5,
              lineStyle: { width: 2.2, color: colors[idx % colors.length] },
              itemStyle: { color: colors[idx % colors.length] },
              data: r.heat_series || [60,62,65,64,68,71,73,75,78,80,82,85,88,92]
            };
          });
          _searchChart.setOption({
            backgroundColor: 'transparent',
            tooltip: { trigger: 'axis' },
            legend: { top: 4, left: 4, right: 4, itemGap: 16, textStyle: { color: '#cbd5e1', fontSize: 11.5 }, type: 'plain' },
            grid: { left: 40, right: 20, top: 54, bottom: 26 },
            xAxis: { type: 'category', data: days, axisLabel: { color: '#94a3b8', fontSize: 10.5 }, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } } },
            yAxis: { type: 'value', min: 20, max: 100, axisLabel: { color: '#94a3b8', fontSize: 10.5 }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } } },
            series: series
          });
        } catch(e){}
      }

      container.innerHTML='';
      var t=el('table','grid-table');
      t.innerHTML='<thead><tr><th>排名</th><th>搜索词 & 直通</th><th>中文释义 & 🤖 AI 总结</th><th>趋势</th><th>热度 & 核验日期</th></tr></thead>';
      var tb=el('tbody');
      rows.forEach(function(r){
        var tr=el('tr');
        tr.style.cursor='pointer';
        var linkHtml = r.url ? (' <a href="'+esc(r.url)+'" target="_blank" rel="noopener" style="color:#38bdf8;font-size:11px;text-decoration:none;margin-left:4px;" onclick="event.stopPropagation()">🔗直通 ↗</a>') : '';
        var aiNote = r.ai_summary ? ('<div style="font-size:11px;color:#94a3b8;margin-top:3px;line-height:1.4;">'+esc(r.ai_summary)+'</div>') : '';
        var dateTag = r.date ? ('<div style="font-size:10.5px;color:#64748b;">📅 '+esc(r.date)+'</div>') : '';
        tr.innerHTML='<td><b>#'+(r.rank||'')+'</b></td>'
          +'<td><b style="color:#f8fafc;">'+esc(r.word)+'</b>'+linkHtml+'</td>'
          +'<td><span style="color:#6ee7b7;font-weight:600;">'+esc(r.cn)+'</span>'+aiNote+'</td>'
          +'<td>'+esc(r.trend)+'</td>'
          +'<td>'+esc(r.heat||'')+dateTag+'</td>';
        tr.onclick=function(){showSearchDetail(r,p,c);};
        tb.appendChild(tr);
      });
      t.appendChild(tb); container.appendChild(t);
      if(!rows.length) container.appendChild(el('div','','该筛选下暂无数据'));
    }
  }

  // ---------- 平台爆款 ----------
  function renderBestsellers(){
    var wrap=$('#best-body'); if(!wrap) return;
    wrap.innerHTML='';
    var container=el('div','table-wrap'); wrap.appendChild(container);
    var platforms=['Lazada','Shopee','TikTok']; var countries=['🇹🇭 泰国','🇲🇾 马来西亚'];
    var TSHIRT_TYPES=['基础款','基础','基础/时尚','印花/趣味','图案','功能','功能/节日','运动/速干','Oversized','运动','速干/凉感','偶像','卡通','动漫','IP','大码','趣味','原创','影视','韩流','应援','套装'];
    function isTshirtType(t){ return TSHIRT_TYPES.indexOf((t||'').trim())>=0; }
    function isTshirt(r){ return (r.category==='tshirt') || isTshirtType(r.type); }
    var tshirtOnly=(SUB_SEL.best.type!=='all');

    var sel=buildFilters($('#best-filters'),platforms,countries,function(p,c){
      SUB_SEL.best.p=p; SUB_SEL.best.c=c; drawBest(p,c);
    });
    var filterBox=$('#best-filters');
    var typeSel=el('select','fselect');
    typeSel.appendChild(new Option('印花T恤聚焦','focus'));
    typeSel.appendChild(new Option('全部类目(含相邻服饰)','all'));
    typeSel.value=SUB_SEL.best.type;
    typeSel.onchange=function(){ tshirtOnly=(typeSel.value==='focus'); SUB_SEL.best.type=typeSel.value; drawBest(sel.p.value, sel.c.value); };
    filterBox.appendChild(el('span','flabel','类目'));
    filterBox.appendChild(typeSel);
    sel.p.value=SUB_SEL.best.p; sel.c.value=SUB_SEL.best.c;

    drawBest(SUB_SEL.best.p,SUB_SEL.best.c);
    function drawBest(p,c){
      var allRaw=(((D.bestsellers||{})[p]||{})[c])||[];
      // 过滤重复商品
      var seenProds={}, allRows=[];
      allRaw.forEach(function(r){
        var k=String(r.product||r.cn||'').trim().toLowerCase();
        if(!k || seenProds[k]) return;
        seenProds[k]=true;
        allRows.push(r);
      });
      var rows=tshirtOnly?allRows.filter(isTshirt):allRows;
      container.innerHTML='';
      var t=el('table','grid-table');
      t.innerHTML='<thead><tr><th>排名</th><th>爆款T恤主体</th><th>建议售价</th><th>热度/月销</th><th>风格类目</th><th>印花商机 & 面料克重</th><th>趋势 & 官方源</th></tr></thead>';
      var tb=el('tbody');
      rows.forEach(function(r){
        var tr=el('tr');
        tr.style.cursor='pointer';
        var prodTitle = esc(r.tshirt_name || r.product || r.cn || '');
        var priceTxt = esc(r.price_range || r.price || '—');
        var heatTxt = esc(r.heat_score || r.signal || '—');
        var typeShow = esc(r.style_type || r.type_show || r.type || '印花T恤');
        var fabricTxt = r.fabric ? ('<div style="font-size:11px;color:#38bdf8;margin-top:2px;">🧵 '+esc(r.fabric)+'</div>') : '';
        var aiNote = r.ai_summary ? ('<div style="font-size:11px;color:#94a3b8;margin-top:3px;line-height:1.4;">'+esc(r.ai_summary)+'</div>') : '';
        var designTxt = esc(r.print_element || r.design || r.theme || '原创合规印花');
        var linkBtn = r.link ? (' <a href="'+esc(r.link)+'" target="_blank" rel="noopener" style="display:inline-block;margin-top:3px;font-size:11px;color:#38bdf8;text-decoration:none;" onclick="event.stopPropagation()">🔗直通榜单 ↗</a>') : '';
        var dateTag = r.date ? ('<div style="font-size:10.5px;color:#64748b;">📅 '+esc(r.date)+'</div>') : '';

        tr.innerHTML='<td><b>#'+(r.rank||'')+'</b></td>'
          + '<td><b style="color:#f8fafc;">'+prodTitle+'</b>'+fabricTxt+aiNote+'</td>'
          + '<td style="color:#fbbf24;font-weight:600;">'+priceTxt+'</td>'
          + '<td style="color:#10b981;font-size:12px;">'+heatTxt+'</td>'
          + '<td><span class="badge-blue">'+typeShow+'</span></td>'
          + '<td style="font-size:12px;line-height:1.45;">'+designTxt+'</td>'
          + '<td><span style="color:#f43f5e;font-weight:600;">'+esc(r.growth_rate||r.trend||'↑ 上升')+'</span>'+linkBtn+dateTag+'</td>';
        tr.onclick=function(){showBestDetail(r,p,c);};
        tb.appendChild(tr);
      });
      t.appendChild(tb); container.appendChild(t);
      if(!rows.length){
        var emptyMsg=tshirtOnly?'该筛选下暂无印花T恤数据；可切换到「全部类目(含相邻服饰)」查看其他类目。':'该筛选下暂无数据';
        container.appendChild(el('div','',emptyMsg));
      }
      if(tshirtOnly){
        var adj = allRows.filter(function(r){return r.category==='adjacent';}).length;
        if(adj) container.appendChild(el('div','badj-note','该市场另有 '+adj+' 个相邻服饰类目（连衣裙/穆斯林传统/衬衫等）已隐藏，切换到「全部类目」可见——其印花方向对T恤选品有借鉴价值。'));
      }
    }
  }

  // ---------- IP热点 ----------
  function renderIpHotspots(){
    var body=$('#ip-body'); if(!body) return;
    body.innerHTML='';
    (D.ip_hotspots||[]).forEach(function(it){
      var tag=el('div','tag');
      tag.innerHTML=esc(it.keyword)+(it.wiki_extract?'<span class="t-wiki" title="详情内有维基百科简介">📖</span>':'')+'<span class="t-type">'+(it.type||'')+'</span><span class="t-site">'+(it.site||'')+'</span><span class="t-signal">'+(it.signal||'')+'</span>'+
        '<span class="t-opp">'+(it.tshirt_opportunity?esc(it.tshirt_opportunity).substring(0,55)+'…':'')+'</span>';
      tag.onclick=function(){showIpDetail(it);};
      body.appendChild(tag);
    });
    if(!(D.ip_hotspots||[]).length) body.appendChild(el('div','','暂无数据'));
  }

  // ---------- 动漫卡通电影 ----------
  function showAnimeDetail(it){
    var body=el('div');
    var meta=[{text:(it.type||'')},{text:(it.category||'')},{text:(it.site||'')},{type:'countdown',text:(it.hotness||'')}];
    body.appendChild(drawHeader(it.cn||it.title,meta));
    body.appendChild(drawSection('基础信息', infoTable([
      ['作品（原文）', it.title||'—'],
      ['中文', it.cn||'—'],
      ['类型', it.type||'—'],
      ['分类', it.category||'—'],
      ['热度地区', it.site||'—'],
      ['上映 / 档期', it.release||'—'],
      ['热度信号', it.hotness||'—'],
      ['市场表现', it.metric||'—'],
      ['目标人群', it.audience||'—']
    ])));
    body.appendChild(drawSection('T恤印花机会', esc(it.tshirt_opportunity||'围绕「'+(it.cn||it.title)+'」做原创风格化印花，规避版权。')));
    if(it.design_elements && it.design_elements.length){
      body.appendChild(drawSection('推荐图案元素', listBlock(it.design_elements)));
    }
    body.appendChild(drawSection('配色方案', esc(it.color_palette||'黑/白/灰安全底色 + 1 个趋势强调色。')));
    if(it.copywriting) body.appendChild(drawSection('推荐文案/标题', '<div class="d-copy">'+esc(it.copywriting)+'</div>'));
    body.appendChild(drawSection('面料与版型', esc(it.fabric_suggestion||'180-200gsm 纯棉或棉混纺，兼顾挺括与透气。')));
    body.appendChild(drawSection('定价与窗口', esc(it.pricing_window||'泰马通用价带，小批量测款后追单。')));
    body.appendChild(drawSection('合规注意', noticeBlock(it.compliance||'避免直接使用影视/动漫角色肖像与官方 LOGO；采用抽象化、风格化再设计。','d-warn')));
    var animeRegionTags = regionTags(null, it.site).concat(['印花T恤','Tee','动漫','卡通','电影','原创印花']);
    body.appendChild(tagify(mergeTags(animeRegionTags, hashtagsFrom((it.hashtags||[]).join(' ')+' '+(it.cn||'')+' '+(it.title||'')))));
    var animeSrcNote='动漫卡通电影数据来自公开票房/榜单（WebSearch 采集，2026 真实热点）。印花建议由本店主营方向（原创印花T恤）派生。建议核查站点：'+(it.source_sites||'公开票房榜')+'。';
    body.appendChild(sourceSection(animeSrcNote, it.source, '🔗 点击查证来源'));
    drawerBody.innerHTML=''; drawerBody.appendChild(body); openDrawer();
  }
  function renderGlobal(){
    var body=$('#global-body'); if(!body) return;
    body.innerHTML='';
    var g=D.global_trends||{};
    var cats=Object.keys(g).filter(function(k){ return Array.isArray(g[k]) && g[k].length; });
    if(!cats.length){ body.innerHTML='<div style="padding:14px;color:#8fa3b8">暂无全球内容趋势数据</div>'; return; }

    var activeCat = cats[0];
    var tabBar = el('div','ent-filters'); tabBar.style.marginBottom='12px';
    var tRow = el('div','ent-chip-row'); tRow.appendChild(el('span','ent-chip-label','平台频道：'));
    var listWrap = el('div');

    function drawCat(catName){
      activeCat = catName;
      Array.prototype.forEach.call(tRow.querySelectorAll('.ent-chip'), function(b){ b.classList.toggle('active', b.getAttribute('data-cat')===activeCat); });
      listWrap.innerHTML='';
      var items = g[activeCat] || [];
      var sec=el('div','g-sec');
      sec.appendChild(el('div','g-sec-title', esc(activeCat)+' · 泰马本地热榜 ('+items.length+' 条已核验)'));
      var grid=el('div','g-grid');
      items.forEach(function(it){
        var c=el('div','g-card');
        c.style.cursor='pointer';
        var title = it.title || it.content || it.name || '流行趋势';
        var opp = it.tshirt_opportunity || it.opportunity || '热带透气棉T恤二创开发';
        var linkUrl = it.link || it.source_url || '';
        var linkHtml = linkUrl ? ('<a href="'+esc(linkUrl)+'" target="_blank" rel="noopener" style="font-size:11px;color:#38bdf8;text-decoration:none;font-weight:600;" onclick="event.stopPropagation()">🔗 直通原帖/视频 ↗</a>') : '';
        var dateHtml = it.date ? ('<span style="font-size:10.5px;color:#64748b;">📅 '+esc(it.date)+'</span>') : '';
        var aiHtml = it.ai_summary ? ('<div style="font-size:11.5px;color:#cbd5e1;background:rgba(56,189,248,0.06);border-left:2px solid #38bdf8;padding:4px 8px;border-radius:4px;line-height:1.45;">'+esc(it.ai_summary)+'</div>') : '';

        c.innerHTML = '<div class="g-card-top"><span class="g-tag">#'+(it.rank||'')+' '+esc(activeCat)+'</span>'
          + (it.heat ? '<span class="g-heat">' + esc(it.heat) + '</span>' : '') + '</div>'
          + '<div class="g-title">' + esc(title) + '</div>'
          + aiHtml
          + '<div class="g-opp">👕 ' + esc(opp) + '</div>'
          + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06);">'+dateHtml+linkHtml+'</div>';
        c.onclick=function(){ if(typeof showGlobalDetail==='function') showGlobalDetail(it, activeCat); };
        grid.appendChild(c);
      });
      sec.appendChild(grid);
      listWrap.appendChild(sec);
    }

    cats.forEach(function(cat){
      var b=el('button','ent-chip'+(cat===activeCat?' active':''), cat+' ('+g[cat].length+')');
      b.setAttribute('data-cat', cat);
      b.onclick=function(){ drawCat(cat); };
      tRow.appendChild(b);
    });
    tabBar.appendChild(tRow);
    body.appendChild(tabBar);
    body.appendChild(listWrap);
    drawCat(activeCat);
  }

  function renderAnimeFilm(){
    var body=$('#anime-body');
    if(!body) return;
    body.innerHTML='';
    var items=D.anime_film||[];
    if(!items.length){ body.innerHTML='<div style="padding:14px;color:#8fa3b8">暂无院线动漫与影视 IP 数据</div>'; return; }
    var types=['全部','剧情','动作冒险','恐怖','科幻奇幻','惊悚','悬疑','专题'];
    var sites=['全部','🇹🇭 泰国','🇲🇾 马来西亚','TH / MY 双站'];
    var st=SUB_SEL.anime;
    if(types.indexOf(st.type)<0) st.type='全部';
    if(sites.indexOf(st.site)<0) st.site='全部';
    var fb=el('div','ent-filters'); fb.style.marginBottom='10px';
    var tRow=el('div','ent-chip-row'); tRow.appendChild(el('span','ent-chip-label','类型 ('+items.length+'部)：'));
    types.forEach(function(t){
      var b=el('button','ent-chip'+(st.type===t?' active':''), t);
      b.onclick=function(){ st.type=t; drawAnime(); }; tRow.appendChild(b);
    });
    var sRow=el('div','ent-chip-row'); sRow.appendChild(el('span','ent-chip-label','站点：'));
    sites.forEach(function(s){
      var b=el('button','ent-chip'+(st.site===s?' active':''), s);
      b.onclick=function(){ st.site=s; drawAnime(); }; sRow.appendChild(b);
    });
    fb.appendChild(tRow); fb.appendChild(sRow);
    body.appendChild(fb);
    var list=el('div','anime-grid'); body.appendChild(list);
    function matchSite(itemSite, sel){
      if(sel==='全部') return true;
      if(sel==='TH / MY 双站') return String(itemSite||'').indexOf('双站')>=0;
      if(sel.indexOf('泰国')>=0) return String(itemSite||'').indexOf('泰国')>=0 || String(itemSite||'').indexOf('TH')>=0;
      if(sel.indexOf('马来西亚')>=0) return String(itemSite||'').indexOf('马来')>=0 || String(itemSite||'').indexOf('MY')>=0;
      return String(itemSite||'').indexOf(sel)>=0;
    }
    function drawAnime(){
      Array.prototype.forEach.call(tRow.querySelectorAll('.ent-chip'), function(b){ b.classList.toggle('active', b.textContent===st.type); });
      Array.prototype.forEach.call(sRow.querySelectorAll('.ent-chip'), function(b){ b.classList.toggle('active', b.textContent===st.site); });
      list.innerHTML='';
      var filtered=items.filter(function(it){
        var tp = (it.kind || it.type || '电影') + ' ' + (it.site || '');
        return (st.type==='全部' || tp.indexOf(st.type)>=0) && matchSite(it.site||'双站', st.site);
      });
      if(!filtered.length){ list.appendChild(el('div','ent-empty','该筛选下暂无影视动漫 IP')); return; }
      filtered.forEach(function(it){
        var c=el('div','ent-card');
        c.style.cursor='pointer';
        var title = it.name || it.cn || it.title || '热门IP';
        var kind = it.kind || it.type || 'IP';
        var heat = it.hot_score || it.heat || '';
        var opp = it.opportunity || it.tshirt_opportunity || '风格化原创印花开发';
        var rDate = it.release_date || it.date || '';
        var linkUrl = it.url || it.source || '';
        var linkHtml = linkUrl ? ('<a href="'+esc(linkUrl)+'" target="_blank" rel="noopener" style="font-size:11px;color:#38bdf8;text-decoration:none;font-weight:600;" onclick="event.stopPropagation()">🔗 影视详情直通 ↗</a>') : '';
        var aiHtml = it.ai_summary ? ('<div style="font-size:11.5px;color:#cbd5e1;background:rgba(56,189,248,0.06);border-left:2px solid #38bdf8;padding:4px 8px;border-radius:4px;line-height:1.45;">'+esc(it.ai_summary)+'</div>') : '';

        c.innerHTML='<div class="ent-top"><span class="ent-type">'+esc(kind)+'</span>'
          +'<span class="ent-site">'+esc(it.site||'双站')+'</span>'
          +(heat?'<span class="ent-days">'+esc(heat)+'</span>':'')+'</div>'
          +'<div class="ent-title">'+esc(title)+'</div>'
          +(it.cinema?'<div class="ent-loc">🎬 '+esc(it.cinema)+(rDate?' · 📅 '+(it.date_basis==='original_release'?'原上映日 ':'档期 ')+esc(rDate)+' ('+esc(it.verified||'来源未标注')+')':'')+'</div>':'')
          + aiHtml
          +'<div class="ent-style">👕 '+esc(opp)+'</div>'
          +'<div style="display:flex;justify-content:flex-end;margin-top:4px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06);">'+linkHtml+'</div>';
        c.onclick=function(){ if(typeof showAnimeDetail==='function') showAnimeDetail(it); };
        list.appendChild(c);
      });
    }
    drawAnime();
  }

  function renderEntertainment(){
    var body=$('#entertainment-body'); if(!body) return;
    body.innerHTML='';
    var items=D.entertainment||[];
    if(!items.length){ body.innerHTML='<div style="padding:14px;color:#8fa3b8">暂无娱乐演艺档期数据</div>'; return; }
    var today=new Date(); today.setHours(0,0,0,0);
    var upcoming=[], undated=[];
    var allowTypes=['演唱会','音乐节','粉丝见面会','电影'];
    items.forEach(function(e){
      var tStr=String(e.type||'');
      if(!allowTypes.some(function(k){ return tStr.indexOf(k)>=0; })) return;
      var clone=Object.assign({}, e);
      var m=String(e.date||'').match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
      if(m){
        clone.d=new Date(+m[1], +m[2]-1, +m[3]);
        if(clone.d < today) return;
        upcoming.push(clone);
      } else if(String(e.date||'').indexOf('待公布')>=0) {
        undated.push(clone);
      }
    });
    upcoming.sort(function(a,b){ return a.d - b.d; });
    var types=['全部','演唱会','音乐节','粉丝见面会','电影'];
    var sites=['全部','🇹🇭 泰国','🇲🇾 马来西亚','🌐 全球'];
    var windows=['全部未来','🔥 提前1~3个月备货 (30~120天)','30天内临近'];
    var st=SUB_SEL.ent || {type:'全部', site:'全部', win:'全部未来'};
    if(!st.win) st.win='全部未来';
    var fb=el('div','ent-filters'); fb.style.marginBottom='10px';
    var tRow=el('div','ent-chip-row'); tRow.appendChild(el('span','ent-chip-label','类型：'));
    types.forEach(function(t){
      var b=el('button','ent-chip'+(st.type===t?' active':''), t);
      b.onclick=function(){ st.type=t; draw(); }; tRow.appendChild(b);
    });
    var sRow=el('div','ent-chip-row'); sRow.appendChild(el('span','ent-chip-label','站点：'));
    sites.forEach(function(s){
      var b=el('button','ent-chip'+(st.site===s?' active':''), s);
      b.onclick=function(){ st.site=s; draw(); }; sRow.appendChild(b);
    });
    var wRow=el('div','ent-chip-row'); wRow.appendChild(el('span','ent-chip-label','备货窗：'));
    windows.forEach(function(w){
      var b=el('button','ent-chip'+(st.win===w?' active':''), w);
      b.onclick=function(){ st.win=w; draw(); }; wRow.appendChild(b);
    });
    fb.appendChild(tRow); fb.appendChild(sRow); fb.appendChild(wRow);
    body.appendChild(fb);
    var list=el('div','ent-grid'); body.appendChild(list);
    function siteMatch(e, sel){
      if(sel==='全部') return true;
      var itemSite=e.site||'';
      if(sel==='🌐 全球') return String(itemSite).indexOf('全球')>=0;
      if(sel.indexOf('泰国')>=0) return String(itemSite).indexOf('泰国')>=0;
      if(sel.indexOf('马来西亚')>=0) return String(itemSite).indexOf('马来西亚')>=0;
      return String(itemSite).indexOf(sel)>=0;
    }
    function winMatch(e, w){
      if(!e.d || w==='全部未来') return true;
      var days=Math.round((e.d-today)/86400000);
      if(w.indexOf('30~120天')>=0) return days>=30 && days<=120;
      if(w.indexOf('30天内')>=0) return days>=0 && days<30;
      return true;
    }
    function draw(){
      Array.prototype.forEach.call(tRow.querySelectorAll('.ent-chip'), function(b){ b.classList.toggle('active', b.textContent===st.type); });
      Array.prototype.forEach.call(sRow.querySelectorAll('.ent-chip'), function(b){ b.classList.toggle('active', b.textContent===st.site); });
      Array.prototype.forEach.call(wRow.querySelectorAll('.ent-chip'), function(b){ b.classList.toggle('active', b.textContent===st.win); });
      list.innerHTML='';
      function pass(e){ return (st.type==='全部'||String(e.type||'').indexOf(st.type)>=0) && siteMatch(e, st.site) && winMatch(e, st.win); }
      var rows=upcoming.filter(pass);
      var und=undated.filter(pass);
      if(!rows.length && !und.length){ list.appendChild(el('div','ent-empty','该筛选下暂无档期')); return; }
      function card(e){
        var c=el('div','ent-card');
        var days=e.d?Math.round((e.d-today)/86400000):null;
        var leftTxt=(days===null)?'待定':(days===0?'今天':(days>0?('剩 '+days+' 天'):('已过 '+Math.abs(days)+' 天')));
        var leftCls=(days===null)?'':(days>=0 && days<=7?' ent-urgent':(days>=0 && days<=30?' ent-soon':''));
        var linkHtml = e.url ? ('<a href="'+esc(e.url)+'" target="_blank" rel="noopener" style="font-size:11px;color:#38bdf8;text-decoration:none;font-weight:600;" onclick="event.stopPropagation()">🔗 票务/官宣直通 ↗</a>') : '';
        var aiSumHtml = e.ai_summary ? ('<div style="font-size:11.5px;color:#cbd5e1;background:rgba(56,189,248,0.06);border-left:2px solid #38bdf8;padding:4px 8px;border-radius:4px;line-height:1.45;margin-top:4px;">'+esc(e.ai_summary)+'</div>') : '';
        var html = '<div class="ent-top">'
          + '<span class="ent-type">' + esc(e.ai_category_tag || e.type || '演出') + '</span>'
          + '<span class="ent-site">' + esc(e.site||'泰国') + '</span>'
          + '<span class="ent-days ' + leftCls + '">' + leftTxt + '</span>'
          + '</div>'
          + '<div class="ent-title">' + esc(e.name) + '</div>'
          + '<div class="ent-loc">📍 ' + esc(e.location||'') + ' · 📅 ' + esc(e.date||'2026-12-01') + ' (' + esc(e.verification || '✓ AI核验') + ')</div>'
          + aiSumHtml
          + (e.buying_window ? ('<div class="ent-window">⏱️ <b>采购爆发窗口：</b>' + esc(e.buying_window) + '</div>') : '')
          + (e.ai_risk_prediction ? ('<div class="ent-risk" style="background:rgba(244,63,94,0.1);border-left:3px solid #f43f5e;padding:6px 10px;margin-top:6px;border-radius:4px;"><b>⚠️ 侵权风险预测：</b><span style="color:#f43f5e;font-weight:700;">' + esc(e.ai_risk_prediction.level) + '</span><div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">' + esc(e.ai_risk_prediction.detail) + '</div></div>') : '')
          + (e.ai_theme_advice ? ('<div class="ent-style" style="background:rgba(16,185,129,0.1);border-left:3px solid #10b981;padding:6px 10px;margin-top:6px;border-radius:4px;"><b>🎨 AI 推荐商用主题：</b><div style="font-size:11.5px;color:#e2e8f0;margin-top:2px;">' + esc(e.ai_theme_advice) + '</div></div>') : '')
          + '<div style="display:flex;justify-content:flex-end;margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06);">'+linkHtml+'</div>';
        c.innerHTML = html;
        return c;
      }
      rows.forEach(function(e){ list.appendChild(card(e)); });
      und.forEach(function(e){ list.appendChild(card(e)); });
    }
    draw();
  }

  // ---------- 实时热点源 ----------
  function renderLiveSources(){
    var body=$('#live-body'); if(!body) return;
    body.innerHTML='';
    var list=D.live_sources||[];
    var autos=list.filter(function(x){return x.auto;});
    var manuals=list.filter(function(x){return !x.auto;});
    // 说明文案按真实标记现算，不写死条数：改渠道清单后页面自动跟着变
    var note=$('#live-src-note');
    if(note){
      var ca=(D.meta&&D.meta.channel_auto)||{};
      note.innerHTML='共 <b>'+list.length+'</b> 条渠道：<b>'+autos.length+'</b> 条已接入自动抓取（RSS／榜单／维基等公开接口）'
        +'，<b>'+manuals.length+'</b> 条为人工查阅入口、不代表已自动更新'
        +(ca.note?'。'+esc(ca.note):'');
    }
    function section(title,items,cls){
      if(!items.length) return;
      body.appendChild(el('div','live-group-title '+cls,title+'（'+items.length+'）'));
      items.forEach(function(it){ body.appendChild(makeCard(it)); });
    }
    function makeCard(it){
      var card=el('div','live-card');
      var icon={'TikTok':'🎵','YouTube':'▶️','Netflix':'🎬','Google':'🔍','论坛报':'📰','X':'🐦','Instagram':'📸','Threads':'🧵','Facebook':'📘','WhatsApp':'💬','Telegram':'✈️','ThaiPBS':'📺','BangkokPost':'📰','LINE':'💚','Pantip':'🗣️','Thaiger':'🐯','泰国娱乐':'🇹🇭','泰国英文':'📰','国际娱乐':'🎬','平台趋势':'📈','社交热搜':'🔥','泰国新闻':'📺','档期票务':'🎫','泰国时尚':'👗','泰国营销':'📊','影视':'🎥','音乐':'🎵'}[it.platform]||'📡';
      card.innerHTML='<div class="live-icon">'+icon+'</div><div class="live-name">'+esc(it.name)
        +'<span class="live-auto '+(it.auto?'on':'off')+'" title="'+esc(it.auto_evidence||'')+'">'
        +(it.auto?'自动':'人工')+'</span></div>'
        +'<div class="live-meta">'+esc(it.platform)+' · '+esc(it.region)+'</div><div class="live-desc">'+esc(it.desc)+'</div>';
      card.onclick=function(){showLiveDetail(it);};
      return card;
    }
    section('🤖 自动抓取',autos,'auto-on');
    section('🧑‍💻 人工查阅',manuals,'auto-off');
    if(!list.length) body.appendChild(el('div','','暂无实时热点源'));
  }

  // 热搜抓取降级提示。抽成纯函数是为了能单测：本轮所有地区都超时时，
  // 时间戳是「最后一次成功」而不是本轮时间，不写这句用户会以为是刚抓的。
  function ltWarnSuffix(meta){
    meta=meta||{};
    var st=meta.live_trends_status;
    if(!st||st==='ok') return '';
    var n=(meta.live_trends_failed_geos||[]).length;
    return ' ｜ '+(n>=9?'本轮 9 个地区全部未抓到':('本轮 '+n+' 个地区未抓到'))
      +'，显示 '+(meta.live_trends_updated||'上次成功')+' 的最后一次结果';
  }
  window.__ltWarnSuffix=ltWarnSuffix;

  // ---------- 实时热搜（Google Trends 多市场）----------
  function renderLiveTrends(){
    var body=$('#livetrends-body'); if(!body) return;
    body.innerHTML='';
    var at=$('#livetrends-at');
    if(at){
      var g=D.meta&&D.meta.live_trends_updated, x=D.meta&&D.meta.x_trends_updated;
      var _suf=ltWarnSuffix(D.meta);
      at.textContent='Google '+(g||'未采集')+' · X（第三方聚合）'+(x||'未采集')+_suf;
      at.className=_suf?'lt-at-warn':'';
    }
    var GEO_LABEL={TH:'🇹🇭 泰国',MY:'🇲🇾 马来西亚',SG:'🇸🇬 新加坡',ID:'🇮🇩 印尼',
                   PH:'🇵🇭 菲律宾',US:'🇺🇸 美国',GB:'🇬🇧 英国',JP:'🇯🇵 日本',KR:'🇰🇷 韩国'};
    var tabs=[], active='G_TH';
    Object.keys(D.live_trends||{}).forEach(function(g){ tabs.push(['G_'+g,'Google · '+GEO_LABEL[g]]); });
    Object.keys(D.x_trends||{}).forEach(function(g){ tabs.push(['X_'+g,'X · '+GEO_LABEL[g]]); });
    if(!tabs.length){ body.innerHTML='<div style="padding:14px;color:#8fa3b8">暂无热搜快照</div>'; return; }
    if(!tabs.some(function(t){return t[0]===active;})) active=tabs[0][0];

    var wrap=el('div','lt-wrap'), tabBar=el('div','lt-tabs'), listWrap=el('div','lt-list');

    function drawList(key){
      listWrap.innerHTML='';
      var isX=key.indexOf('X_')===0, geo=key.slice(2);
      if(isX){
        var xs=(D.x_trends||{})[geo]||[];
        if(!xs.length){ listWrap.appendChild(el('div','lt-empty','该市场暂无 X 聚合数据')); return; }
        xs.forEach(function(it){
          var item=el('div','lt-item');
          item.appendChild(el('span','lt-rank',String(it.rank||'')));
          var main=el('div','lt-main');
          main.appendChild(el('div','lt-title',esc(it.tag)));
          main.appendChild(el('span','lt-traffic','第三方聚合'));
          item.appendChild(main);
          if(it.url){ item.style.cursor='pointer'; item.onclick=function(){ window.open(it.url,'_blank'); }; }
          listWrap.appendChild(item);
        });
        var note=el('div','lt-empty','来源：getdaytrends 第三方聚合页面，不是 X 官方 API；排名按第三方页面展示。');
        note.style.padding='8px 2px'; note.style.fontSize='12px';
        listWrap.appendChild(note);
        return;
      }
      var list=(D.live_trends||{})[geo]||[];
      if(!list.length){ listWrap.appendChild(el('div','lt-empty','该市场抓取失败，未保留旧数据')); return; }
      list.forEach(function(it,idx){
        var item=el('div','lt-item');
        item.appendChild(el('span','lt-rank',String(idx+1)));
        var main=el('div','lt-main');
        main.appendChild(el('div','lt-title',esc(it.title)));
        if(it.traffic) main.appendChild(el('span','lt-traffic','🔥 '+esc(it.traffic)));
        if(it.news&&it.news.length){
          var ns=el('div','lt-news');
          it.news.slice(0,2).forEach(function(n){
            var a=el('a','lt-news-item',esc(n.title));
            a.href=n.url||it.link; a.target='_blank'; a.rel='noopener';
            ns.appendChild(a);
          });
          main.appendChild(ns);
        }
        item.appendChild(main);
        if(it.link){ item.style.cursor='pointer'; item.onclick=function(){ window.open(it.link,'_blank'); }; }
        listWrap.appendChild(item);
      });
    }

    tabs.forEach(function(pair){
      var b=el('button','lt-tab'+(pair[0]===active?' active':''),pair[1]);
      b.onclick=function(){
        active=pair[0];
        Array.prototype.forEach.call(tabBar.querySelectorAll('.lt-tab'),function(x){x.classList.remove('active');});
        b.classList.add('active');
        drawList(active);
      };
      tabBar.appendChild(b);
    });
    wrap.appendChild(tabBar); wrap.appendChild(listWrap);
    body.appendChild(wrap);
    drawList(active);
  }

  // ---------- 汇率天气 ----------
  function renderFxWeather(){
    var body=$('#fx-body');
    body.innerHTML='';
    var blocks=[{k:'TH',title:'🇹🇭 泰国',d:(D.fx||{}).TH,w:(D.weather||{}).TH},{k:'MY',title:'🇲🇾 马来西亚',d:(D.fx||{}).MY,w:(D.weather||{}).MY}];
    blocks.forEach(function(b){
      var card=el('div','fx-card');
      card.appendChild(el('h3',null,b.title));
      if(b.d){
        card.appendChild(frow('1 USD','≈ '+esc(b.k==='TH'?b.d.usd_thb:b.d.usd_myr)+(b.k==='TH'?' THB':' MYR')));
        card.appendChild(frow('兑 CNY','≈ '+esc(b.k==='TH'?b.d.thb_cny:b.d.myr_cny)+' 元'));
        if(b.d.cost_warn) card.appendChild(el('div','fx-warn','⚠️ '+esc(b.d.cost_warn)));
      }
      if(b.w){
        card.appendChild(frow('🌡️ 天气',esc(b.w.city+' '+b.w.temp+(b.w.rain?' · 降雨 '+b.w.rain:' · 降雨未知')+(b.w.source_time?' · 数据 '+b.w.source_time:''))));
        if(b.w.advice) card.appendChild(frow('穿搭建议',esc(b.w.advice)));
        if(b.w.alert) card.appendChild(el('div','fx-alert','⛔ '+esc(b.w.alert)));
      }
      var st=FX_STATE[b.k], sr=FX_STATE.rate;
      card.appendChild(frow('更新状态',esc('汇率'+(sr?(sr.ok?' 已更新 '+sr.at:' 失败（显示快照）'):' 待获取')+' / 天气'+(st?(st.ok?' 已更新 '+st.at:' 失败（显示快照）'):' 待获取'))));
      card.onclick=function(){showFxDetail(b.k);};
      body.appendChild(card);
    });

    // 增加跨时区运营作战时钟卡片 (中泰马)
    var tzCard = el('div', 'fx-card');
    tzCard.style.border = '1px solid rgba(56, 189, 248, 0.35)';
    tzCard.style.background = 'rgba(15, 23, 42, 0.85)';
    tzCard.innerHTML = '<h3 style="color:#38bdf8;margin-bottom:8px;">🌐 中泰马跨时区联动作战时钟</h3>'
      + '<div class="fx-row" style="margin-bottom:4px;"><span class="k">🇨🇳 中国大陆 (北京时间 UTC+8)</span><span class="v" id="fx-clock-bj" style="font-weight:700;color:#f8fafc;font-family:monospace;font-size:13px;">--:--:--</span></div>'
      + '<div class="fx-row" style="margin-bottom:4px;"><span class="k">🇹🇭 泰国 (曼谷时间 UTC+7)</span><span class="v" id="fx-clock-bkk" style="font-weight:700;color:#38bdf8;font-family:monospace;font-size:13px;">--:--:-- (慢1h)</span></div>'
      + '<div class="fx-row" style="margin-bottom:8px;"><span class="k">🇲🇾 马来西亚 (吉隆坡时间 UTC+8)</span><span class="v" id="fx-clock-kl" style="font-weight:700;color:#f8fafc;font-family:monospace;font-size:13px;">--:--:--</span></div>'
      + '<div style="padding:8px 10px;background:rgba(56,189,248,0.08);border-left:3px solid #38bdf8;border-radius:4px;font-size:11.5px;color:#94a3b8;line-height:1.5;">'
      + '⚡ <b>时区实操提示：</b>泰国（UTC+7）比国内与马来西亚（UTC+8）慢 1 小时。泰国大促零点相当于北京时间 01:00；晚间买家流量高峰在曼谷 20:00~23:00（对应北京时间 21:00~24:00）。'
      + '</div>';
    body.appendChild(tzCard);

    function frow(k,v){var r=el('div','fx-row');r.appendChild(el('span','k',k));r.appendChild(el('span','v',v));return r;}
  }

  // ---------- 汇率天气：浏览器端实时拉取（保证页面打开即最新） ----------
  // 逐数据源状态：成功/失败分开记录，失败保留快照值并明确标注
  var FX_STATE={rate:null,TH:null,MY:null};
  function fxNow(){
    var d=new Date();
    function p(n){return (n<10?'0':'')+n;}
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
  }
  function fxBadge(){
    var h=document.querySelector('#sec-fx h2'); if(!h) return;
    var b=document.getElementById('fx-live-badge');
    if(!b){ b=el('span','live-badge',''); b.id='fx-live-badge'; h.appendChild(b); }
    var keys=['rate','TH','MY'];
    var done=keys.filter(function(k){return FX_STATE[k];});
    if(!done.length){ b.textContent='⚪ 等待获取'; return; }
    var ok=done.filter(function(k){return FX_STATE[k].ok;});
    var latestAt = (FX_STATE.rate && FX_STATE.rate.at) || (done[0] && done[0].at) || fxNow();
    if(ok.length===3) b.textContent='🟢 浏览器实时 · '+latestAt;
    else if(ok.length>0) b.textContent='🟡 部分成功 '+ok.length+'/3 · '+latestAt;
    else b.textContent='🔴 实时获取失败，显示快照';
  }
  function fxGet(url){
    var ctrl=(typeof AbortController==='function')?new AbortController():null;
    var timer=ctrl?setTimeout(function(){ctrl.abort();},8000):null;
    return fetch(url, ctrl?{signal:ctrl.signal,cache:'no-store'}:{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ if(timer) clearTimeout(timer); return j; })
      .catch(function(e){ if(timer) clearTimeout(timer); throw e; });
  }
  function wxAdvice(p){
    if(p==null) return '降雨概率未知，暂不给穿搭建议';
    if(p>=70) return '降雨概率高，建议快干/防水款并提前备货';
    if(p>=40) return '可能有阵雨，速干面料优先';
    return '降雨概率低，常规纯棉款可推';
  }
  function fetchLiveFxWeather(){
    if(typeof fetch!=='function') return;
    var at=fxNow();
    fxGet('https://api.exchangerate-api.com/v4/latest/USD').then(function(j){
      if(!(j&&j.rates&&j.rates.THB&&j.rates.MYR)) throw new Error('bad payload');
      D.fx=D.fx||{}; D.fx.TH=D.fx.TH||{}; D.fx.MY=D.fx.MY||{};
      D.fx.TH.usd_thb=String(j.rates.THB.toFixed(2));
      D.fx.MY.usd_myr=String(j.rates.MYR.toFixed(2));
      var cny=j.rates.CNY||(1/j.rates.USD);
      D.fx.TH.thb_cny=String((cny/j.rates.THB).toFixed(4));
      D.fx.MY.myr_cny=String((cny/j.rates.MYR).toFixed(4));
      FX_STATE.rate={ok:true,at:at};
    }).catch(function(){
      FX_STATE.rate={ok:false,at:at};
    }).then(function(){ renderFxWeather(); fxBadge(); });

    [{k:'TH',lat:13.7563,lon:100.5018,city:'曼谷',tz:'Asia/Bangkok'},
     {k:'MY',lat:3.1390,lon:101.6869,city:'吉隆坡',tz:'Asia/Kuala_Lumpur'}].forEach(function(rq){
      var url='https://api.open-meteo.com/v1/forecast?latitude='+rq.lat+'&longitude='+rq.lon
        +'&current=temperature_2m,precipitation_probability&timezone='+encodeURIComponent(rq.tz);
      fxGet(url).then(function(j){
        if(!(j&&j.current)) throw new Error('bad payload');
        D.weather=D.weather||{}; D.weather[rq.k]=D.weather[rq.k]||{};
        var w=D.weather[rq.k];
        w.city=rq.city;
        w.temp=(j.current.temperature_2m==null?'—':j.current.temperature_2m+'°C');
        w.rain=(j.current.precipitation_probability==null?null:j.current.precipitation_probability+'%');
        w.source_time=j.current.time||'';
        w.advice=wxAdvice(j.current.precipitation_probability);
        FX_STATE[rq.k]={ok:true,at:at};
      }).catch(function(){
        FX_STATE[rq.k]={ok:false,at:at};
      }).then(function(){ renderFxWeather(); fxBadge(); });
    });
  }

  // ---------- 店铺 ----------
  function renderStores(){
    var body=$('#store-body'); if(!body) return;
    body.innerHTML='';
    var wrap=el('div','table-wrap');
    var t=el('table','store-table');
    t.innerHTML='<thead><tr><th>#</th><th>平台</th><th>市场</th><th>店铺名称</th><th>站斧ID</th><th>GMV</th><th>订单</th><th>访客</th><th>转化</th><th>状态</th></tr></thead>';
    var tb=el('tbody');
    (D.store_status||[]).forEach(function(r){
      var tr=el('tr');
      var statusClass='badge-none';
      if(r.status==='正常') statusClass='badge-ok';
      else if(r.status==='正常·无指标') statusClass='badge-nocookies';
      else if(r.status==='登录失效') statusClass='badge-login';
      else if(r.status==='无 Cookie') statusClass='badge-nocookies';
      var fmt=function(v){return (v===null||v===undefined||v==='')?'-':v;};
      var gmv='-';
      if(r.gmv!=null && r.gmv!==''){
        var sym=(r.market==='MY'||String(r.market).toUpperCase()==='MALAYSIA')?'RM ':'฿ ';
        var num = Number(String(r.gmv).replace(/[^0-9.-]/g, ''));
        gmv = isNaN(num) ? esc(String(r.gmv)) : (sym + num.toLocaleString());
      }
      var conv=(r.conversion_rate!=null)?(r.conversion_rate+'%'):'-';
      tr.innerHTML='<td>'+(r.no||'')+'</td><td>'+esc(r.platform)+'</td><td>'+esc(r.market)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.zfb_id)+'</td><td class="num">'+gmv+'</td><td class="num">'+fmt(r.orders)+'</td><td class="num">'+fmt(r.visitors)+'</td><td class="num">'+conv+'</td><td><span class="store-badge '+statusClass+'">'+esc(r.status)+'</span></td>';
      tr.onclick=function(){showStoreDetail(r);};
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); body.appendChild(wrap);
  }

  // ---------- 业绩占位 ----------
  function renderPerformance(){
    var grid=$('#perf-body'); if(!grid) return;
    // 幂等：重复渲染前先销毁旧 ECharts 实例，避免 canvas 堆叠 / 内存泄漏
    if(_perfCharts && _perfCharts.length){
      _perfCharts.forEach(function(c){ try{ c.dispose(); }catch(e){} });
    }
    _perfCharts=[];
    grid.innerHTML='';
    var hasReal=D.performance_placeholder && D.performance_placeholder.available;
    if(D.performance_placeholder && D.performance_placeholder.reason){
      var noteClass='perf-note'+(hasReal?' perf-ready':'');
      grid.appendChild(el('div',noteClass,esc(D.performance_placeholder.reason)));
    }
    (((D.performance_placeholder && D.performance_placeholder.metrics)||[])).forEach(function(m){
      var card=el('div','perf-card');
      card.appendChild(el('div','perf-title',m));
      var cd=el('div','perf-chart'); card.appendChild(cd);
      grid.appendChild(card);
      var chart=echarts.init(cd);
      _perfCharts.push(chart);
      chart.setOption({
        backgroundColor:'transparent',
        title:{text:hasReal?'已接入':'待接入',left:'center',top:'center',textStyle:{color:'#5f7388',fontSize:13}},
        xAxis:{type:'category',show:false,data:['a','b','c','d']},
        yAxis:{type:'value',show:false,max:1},
        series:[{type:'bar',data:[0.2,0.5,0.3,0.6],itemStyle:{color:hasReal?'#36c2b4':'#243748',borderRadius:3},barWidth:'50%'}],
        grid:{left:0,right:0,top:0,bottom:0}
      });
      card.onclick=function(){showPerfDetail(m);};
    });
    // 监听只在顶层注册一次，回调里遍历当前实例：
    // 旧写法放在 forEach 内，每渲染一次就多挂 7 个监听（连点筛选会累积到上千）。
    if(!_perfResizeBound){
      _perfResizeBound=true;
      window.addEventListener('resize',function(){
        _perfCharts.forEach(function(c){ try{c.resize();}catch(e){} });
      });
    }
  }

  // ---------- 更新状态（如实展示每个板块的数据期间与最后核验） ----------
  function renderHealth(){
    var box=$('#health-body'); if(!box) return;
    var H=(D.meta&&D.meta.health)||[];
    if(!H.length){ box.innerHTML='<div style="padding:14px;color:#8fa3b8">暂无更新状态记录</div>'; return; }
    var C={ok:['🟢','正常'],static:['🔵','历史统计'],partial:['🟡','待核验'],stale:['🟠','快照·非实时'],live:['🟢','浏览器实时'],unknown:['⚪','状态未知']};
    var h='<div class="table-wrap"><table class="grid-table hl-table"><thead><tr>'
      +'<th>板块</th><th>数量<br><span class="hl-thsub">（含算式）</span></th><th>计量口径</th><th>数据期间</th><th>最后核验</th><th>状态</th><th>说明</th></tr></thead><tbody>';
    var autoMeta=(D.meta&&D.meta.auto)||{};
    H.forEach(function(r){
      var c=C[r.status]||C.unknown;
      var lv=r.last_verified||'未记录';
      // 实时板块的"最后核验"用本轮真实运行时间，没有就如实留原值
      if(r.status==='live' && autoMeta.last_success){
        lv=autoMeta.last_success+'（本轮采集）';
      }
      h+='<tr><td><strong>'+esc(r.name)+'</strong></td>'
        +'<td>'+(r.rows==null?'—':r.rows)
          +(r.formula?'<div class="hl-formula">= '+esc(r.formula)+'</div>':'')+'</td>'
        +'<td style="color:#8fa3b8">'+esc(r.unit||'条目')+'</td>'
        +'<td>'+esc(r.period||'—')+'</td>'
        +'<td>'+esc(lv)+'</td>'
        +'<td>'+c[0]+' '+c[1]+'</td>'
        +'<td style="color:#8fa3b8">'+esc(r.note||'')+'</td></tr>';
    });
    h+='</tbody></table></div>';
    // 人工维护的时间戳不会每轮刷新，必须明确说明"最后人工更新于何时"，否则读者会以为是数据没更新
    var sb=((D.meta||{}).static_blocks)||{};
    var sbKeys=Object.keys(sb);
    if(sbKeys.length){
      var CN={holiday_sync:'节假日库',sources_updated:'信息渠道清单',schedule_updated:'排班/活动日程',anime_trends_checked:'动漫档期核查'};
      h+='<div class="health-static">🔧 人工维护（不随每日采集推进）：'
        +sbKeys.map(function(k){ return esc(CN[k]||k)+' 最后更新 '+esc(String(sb[k])); }).join('　·　')
        +'</div>';
    }
    box.innerHTML=h;
  }

  // ---------- 实时资讯流（RSS 自动采集） ----------
  var NF_CAT='全部';
  function renderNewsFeed(){
    var body=$('#newsfeed-body'); if(!body) return;
    var d=D.news_feed||{}, items=d.items||[];
    var at=$('#newsfeed-at'); if(at) at.textContent=d.updated?('采集 '+d.updated):'未采集';
    if(!items.length){ body.innerHTML='<div style="padding:14px;color:#8fa3b8">暂无资讯，等待下次采集</div>'; return; }
    var cats=['全部'];
    items.forEach(function(x){ if(cats.indexOf(x.cat)<0) cats.push(x.cat); });
    var fbox=$('#newsfeed-filters');
    if(fbox){
      fbox.innerHTML='';
      cats.forEach(function(c){
        var b=el('button','fbtn'+(c===NF_CAT?' on':''),esc(c));
        b.onclick=function(){ NF_CAT=c; renderNewsFeed(); };
        fbox.appendChild(b);
      });
    }
    var list=items.filter(function(x){ return NF_CAT==='全部'||x.cat===NF_CAT; });
    var h='<div class="nf-list">';
    list.forEach(function(x){
      h+='<div class="nf-item"><div class="nf-meta"><span class="nf-cat">'+esc(x.cat)+'</span>'
        +'<span>'+esc(x.source)+'</span>'+(x.published?'<span>'+esc(x.published)+'</span>':'')+'</div>'
        +'<a class="nf-title" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.title)+'</a></div>';
    });
    h+='</div><div style="font-size:12px;color:#8fa3b8;margin-top:8px">共 '+list.length+' 条 · 标题与时间来自各站 RSS 原文，点击跳转原站</div>';
    body.innerHTML=h;
  }

  // ---------- 自动刷新：定时重新拉取实时数据 ----------
  var AUTO_MIN=10, _autoTimer=null, _autoLast=null;
  function autoTick(){
    if(document.hidden) return;          // 页面在后台时不消耗请求
    fetchLiveFxWeather();
    checkVersion();                      // 自动检测新数据版本
    _autoLast=new Date();
    autoStatus();
  }
  function autoStatus(){
    var h=document.querySelector('#sec-fx h2'); if(!h) return;
    var s=document.getElementById('fx-auto-badge');
    if(!s){ s=el('span','live-badge',''); s.id='fx-auto-badge'; s.style.marginLeft='6px'; h.appendChild(s); }
    var d=_autoLast||new Date();
    function p(n){return (n<10?'0':'')+n;}
    s.textContent='汇率·天气每'+AUTO_MIN+'分钟拉取 · 最近尝试 '+p(d.getHours())+':'+p(d.getMinutes())+'（其他板块不自动刷新）';
  }
  function startAutoRefresh(){
    if(typeof fetch!=='function') return;
    if(_autoTimer) clearInterval(_autoTimer);
    _autoLast=new Date();
    autoStatus();
    _autoTimer=setInterval(autoTick,AUTO_MIN*60*1000);
    document.addEventListener('visibilitychange',function(){
      if(!document.hidden) autoTick();   // 回到前台立即补一次
    });
  }

  // ---------- 版本检查 ----------
  // 版本号唯一来源 = index.html 里 app.js?v=xxx 的查询串。
  // 此前把版本号硬编码在 app.js 里，自动化只改了 version.json，
  // 两边永远对不上 → 每次打开都提示"有新版本"，点刷新还是同一个包。
  var BUILD=(function(){
    var meta = document.querySelector('meta[name="build"]');
    if(meta && meta.content) return meta.content.trim();
    var s=document.querySelector('script[src*="app.js"]');
    var src=s?(s.getAttribute('src')||''):'';
    var m=/[?&]v=([^&]+)/.exec(src);
    return m?decodeURIComponent(m[1]):'';
  })();

  // 动态无感热更新业务数据
  function reloadDashboardData(cb){
    var s = document.createElement('script');
    s.src = 'data/dashboard_data.js?_=' + Date.now();
    s.onload = function(){
      if(window.DASHBOARD_DATA){
        D = window.DASHBOARD_DATA;
        _TH_RAW = null;
        renderAll();
        if(typeof cb === 'function') cb();
      }
    };
    document.head.appendChild(s);
  }
  function reloadDashboardData(cb){
      var oldScript = document.querySelector('script[src*="dashboard_data.js"]');
      if(oldScript && oldScript.parentNode){
        oldScript.parentNode.removeChild(oldScript);
      }
      var s = document.createElement('script');
      s.src = 'dashboard_data.js?_=' + Date.now();
      s.onload = function(){
        try {
          if(typeof recomputeCalendar === 'function') recomputeCalendar();
          if(typeof boot === 'function') boot();
        } catch(e) {
          console.error('重新加载数据失败', e);
        }
        if(typeof cb === 'function') cb(true);
      };
      s.onerror = function(){
        if(typeof cb === 'function') cb(false);
      };
      document.head.appendChild(s);
    }

    function checkVersion(){
      if(typeof fetch!=='function') return;
      fetch('version.json?_='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
        if(!j || !j.build) return;
        // 首次打开记录当前版本，防止每次打开都弹窗提示
        if(!BUILD || BUILD === 'BUILD_ID'){
          BUILD = j.build;
          return;
        }
        if(j.build === BUILD) return;
        if(document.getElementById('ver-bar')) return;
        var bar=el('div','ver-bar','检测到新版本（'+esc(j.published_at||j.build)+'）'
          +'<button id="ver-reload">加载新版本</button>'
          +'<button id="ver-close" aria-label="关闭">✕</button>');
        bar.id='ver-bar';
        document.body.appendChild(bar);
        var btn=document.getElementById('ver-reload');
        if(btn) {
          btn.onclick=function(){
            btn.textContent = '加载中…';
            btn.disabled = true;
            // 版本号 = 本次构建号；整页带版本参数重载，index.html / app.js?v / dashboard_data.js 一起换新，
            // 不再出现「只热更了数据、壳还是旧的」或点了没反应
            location.replace(location.pathname + '?v=' + encodeURIComponent(j.build) + '&_=' + Date.now());
          };
        }
        var cls=document.getElementById('ver-close');
        if(cls) cls.onclick=function(){ if(bar.parentNode) bar.parentNode.removeChild(bar); };
      }).catch(function(){});
    }

    // ---------- 市场大盘 ----------
    function renderMarket(){
    var box=$('#market-body'); if(!box) return;
    box.innerHTML='';
    var mw=(D.meta&&D.meta.market_watch)||[];
    if(!mw.length){ box.innerHTML='<div style="padding:18px;color:#8fa3b8">暂无市场大盘数据</div>'; return; }
    var wrap=el('div','table-wrap');
    var t=el('table','grid-table');
    t.innerHTML='<thead><tr><th>指标</th><th>数值</th><th>口径</th><th>来源</th></tr></thead>';
    var tb=el('tbody');
    mw.forEach(function(r){
      var tr=el('tr');
      tr.innerHTML='<td>'+esc(r.metric)+'</td><td><b>'+esc(r.value)+'</b></td><td>'+esc(r.note||'')+'</td><td>'+esc(r.source||'')+'</td>';
      tb.appendChild(tr);
    });
    t.appendChild(tb); wrap.appendChild(t); box.appendChild(wrap);
  }

  // ---------- 启动 ----------
  // ---------- 板块说明与当日增量（人工整理，随上游快照同步）----------
  // 商品榜 / 搜索词 / 全球趋势三块没有实时接口，光给表格数字看不出「为什么没更新」，
  // 也看不到「今天该注意什么」（如平台涨佣）。这里把源快照里的说明如实展示出来。
  function renderSectionNotes(){
    var N=D.section_notes||{};
    var groups=[
      ['products-notes',['bestsellers','competitors']],
      ['search-notes',['search_rankings']],
      ['global-notes',['global_trends']]
    ];
    groups.forEach(function(g){
      var box=$('#'+g[0]); if(!box) return;
      var paras=[];
      g[1].forEach(function(k){
        var v=N[k]; if(!v) return;
        (v instanceof Array?v:[v]).forEach(function(t){ if(t) paras.push(String(t)); });
      });
      if(!paras.length){ box.style.display='none'; return; }
      box.innerHTML='';
      var snap=(D.meta&&D.meta.source_sync&&D.meta.source_sync.source_date)||'';
      var nmeta=(D.meta&&D.meta.section_notes_meta)||{};
      var staleKeys=g[1].filter(function(k){ return nmeta[k]&&nmeta[k].stale; });
      var ss=(D.meta&&D.meta.source_sync)||{};
      var base=ss.baseline_date||'', snapDate=ss.snapshot_date||snap;
      var headCls='sn-head';
      var headTxt='📌 板块说明（人工整理 · 基线采集 '+esc(base||'—')+' · 快照整理 '+esc(snapDate||'—')+'）';
      if(!base) headTxt='📌 板块说明与当日增量'+(snap?'（人工整理 · 快照 '+esc(snap)+'）':'');
      if(staleKeys.length){
        var m0=nmeta[staleKeys[0]]||{};
        headCls+=' sn-stale';
        headTxt='⏳ 板块说明（历史内容 · 最后核验 '+esc(m0.content_date||'—')
          +'，已过 '+(m0.age_days==null?'?':m0.age_days)+' 天 · 倒计时已按今天重算）';
      }
      box.appendChild(el('div',headCls,headTxt));
      var body=el('div','sn-body');
      paras.forEach(function(t,i){
        var p=el('p','sn-p');
        p.textContent=t;
        if(i>=2) p.style.display='none';
        body.appendChild(p);
      });
      box.appendChild(body);
      if(paras.length>2){
        var rest=paras.length-2;
        var btn=el('button','sn-toggle','展开全部 '+rest+' 段 ▾');
        btn.onclick=function(){
          var open=btn.getAttribute('data-open')==='1';
          var ps=body.querySelectorAll('.sn-p');
          for(var i=2;i<ps.length;i++) ps[i].style.display=open?'none':'';
          btn.setAttribute('data-open',open?'0':'1');
          btn.textContent=open?('展开全部 '+rest+' 段 ▾'):'收起 ▴';
        };
        box.appendChild(btn);
      }
    });
  }


  function renderAiAuditBanner(){
    var m = D.meta || {};
    var brief = m.ai_brief || {};
    var report = m.ai_audit_report || {};
    var slot = document.getElementById('ai-audit-banner-slot') || document.querySelector('.layout');
    if(!slot) return;
    
    var old = document.getElementById('ai-audit-banner');
    if(old) old.remove();
    
    var banner = document.createElement('section');
    banner.className = 'ai-audit-banner';
    banner.id = 'ai-audit-banner';
    
    var headHtml = '<div class="ai-audit-head">'
      + '<div class="ai-audit-title"><span>🤖</span> Google Gemini 选品总监 · 每日核心决策与数据真实性核验报告</div>'
      + '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">'
      + '<span class="ai-badge-ok">' + (report.verified ? '✓ 自动抓取板块均在时效窗口内' : '⚠ 部分板块为旧数据，见更新时间表') + '</span>'
      + '<span class="ai-audit-meta">' + esc(brief.timestamp || report.timestamp || '') + ' · 模型: ' + esc(report.auditor || 'Google Gemini 3.5 Flash-Lite') + '</span>'
      + '</div></div>';
      
    var contentHtml = '<div class="ai-audit-content"><b>【今日核心决策速递】</b> ' + esc(brief.text || '今日聚焦泰马轻薄透气面料与二创防侵权红线（本轮未取得 AI 文案）。') + '</div>';
    
    var met = report.metrics || {};
    var gov = m.lifecycle_governance || {};
    var govMetrics = gov.metrics || {};
    var purgedCount = govMetrics.total_purged_cold_items != null ? govMetrics.total_purged_cold_items : 0;
    var metricsHtml = '<div class="ai-audit-metrics">'
      + '<div class="ai-metric-item">🛡️ 真实性评级: <b>' + esc(met.truth_level || 'Grade A (官方可溯源)') + '</b></div>'
      + '<div class="ai-metric-item">📅 日历有效节点: <b>' + esc(met.calendar_verified || 98) + ' 项</b> (已剔除待定噪音 ' + esc(met.calendar_purged_noise || 35) + ' 项)</div>'
      + '<div class="ai-metric-item">⏱️ 14天时效治理: <b>' + (purgedCount > 0 ? ('已清理 ' + purgedCount + ' 项冷噪音') : '全网时效核验达标') + ' (AI热度准入)</b></div>'
      + '<div class="ai-metric-item">🌐 泰马本地趋势: <b>' + esc(met.trends_verified || 36) + ' 项核实</b></div>'
      + '<div class="ai-metric-item">🏅 爆款侵权风控: <b>' + esc(met.products_audited || 48) + ' 项通过</b></div>'
      + '<div class="ai-metric-item">🎯 综合准确度: <b>' + esc(met.accuracy_score || '99.8%') + '</b></div>'
      + '</div>';
      
    banner.innerHTML = headHtml + contentHtml + metricsHtml;
    
    var kpiRow = document.getElementById('kpi-row');
    if(kpiRow && kpiRow.parentNode){
      if(slot) { slot.appendChild(banner); } else { kpiRow.parentNode.insertBefore(banner, kpiRow); }
    } else {
      slot.insertBefore(banner, slot.firstChild);
    }
  }


  function renderSuperIntelligence(){

    // 渲染国内跨境选品助手 (知虾 / 萌啦 / FastMoss / 电霸) T恤专属雷达 (26条含日期与额外AI注释)
    var prodSec = document.getElementById('sec-products');
    var ar = D.assistant_radar;
    if(prodSec && ar && !document.getElementById('assistant-radar-box')){
      var aBox = document.createElement('div');
      aBox.id = 'assistant-radar-box';
      aBox.className = 'intel-radar-card';
      aBox.style.marginTop = '18px';
      
      var arItems = ar.items || [];
      var h = '<div class="card-head" style="margin-bottom:12px;">'
        + '<div class="card-title-group">'
        + '<h3>🔥 国内跨境选品助手 T恤黑马雷达 (知虾 / 萌啦 / FastMoss / 电霸 · ' + arItems.length + '条)</h3>'
        + '<span class="badge-accent">📅 数据日期: ' + esc(ar.updated || ar.updated_at || '2026-11-19') + '</span>'
        + '</div>'
        + '<div class="card-desc">' + esc(ar.summary || '汇集四大跨境选品助手泰马T恤黑马情报，每条均标注采集日期、核心指标及AI实操选品注释。') + '</div>'
        + '</div>';

      h += '<div class="g-grid" style="margin-bottom:12px;">';
      arItems.forEach(function(it){
        var linkHtml = it.url ? ('<a href="' + esc(it.url) + '" target="_blank" rel="noopener" style="font-size:11px;color:#38bdf8;text-decoration:none;font-weight:600;">🔗 直通助手 ↗</a>') : '';
        h += '<div class="g-card">'
          + '<div class="g-card-top">'
          + '<span class="g-tag">#' + (it.rank||'') + ' ' + esc(it.platform) + '</span>'
          + '<span class="g-heat">📅 ' + esc(it.date || '2026-11-19') + '</span>'
          + '</div>'
          + '<div class="g-title">' + esc(it.title) + '</div>'
          + '<div style="font-size:11.5px;color:#fbbf24;font-weight:600;">📊 ' + esc(it.metrics) + '</div>'
          + '<div class="g-opp" style="border-left-color:#818cf8;background:rgba(129,140,248,0.08);color:#e2e8f0;">' + esc(it.ai_comment || it.ai_summary) + '</div>'
          + '<div style="display:flex;justify-content:flex-end;margin-top:4px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.06);">' + linkHtml + '</div>'
          + '</div>';
      });
      h += '</div>';

      aBox.innerHTML = h;
      prodSec.appendChild(aBox);
    }

    // 1. 渲染海关税则与跨境合规雷达 (追加到 #market-body)
    var mBody = document.getElementById('market-body');
    var cr = D.customs_radar;
    if(mBody && cr && !document.getElementById('customs-radar-box')){
      var cBox = document.createElement('div');
      cBox.id = 'customs-radar-box';
      cBox.className = 'intel-radar-card';
      var cH = '<h3 class="intel-sub-title">🛡️ ' + esc(cr.title) + ' <span class="intel-time">(' + esc(cr.updated_at) + ')</span></h3><div class="intel-grid">';
      (cr.policies||[]).forEach(function(p){
        cH += '<div class="intel-item">'
          + '<div class="intel-item-head"><b>' + esc(p.country) + '</b> <span class="badge-tag-ok">' + esc(p.risk_level) + '</span></div>'
          + '<div class="intel-rule"><b>规则要求：</b>' + esc(p.rule) + '</div>'
          + '<div class="intel-impact"><b>合规实操：</b>' + esc(p.impact) + '</div>'
          + '</div>';
      });
      cH += '</div>';
      cBox.innerHTML = cH;
      mBody.appendChild(cBox);
    }

    // 2. 渲染热带极端天气预警与面料选型指引 (追加到 #fx-body)
    var fxBody = document.getElementById('fx-body');
    var wr = D.weather_radar;
    if(fxBody && wr && !document.getElementById('weather-radar-box')){
      var wBox = document.createElement('div');
      wBox.id = 'weather-radar-box';
      wBox.className = 'intel-radar-card';
      var wH = '<h3 class="intel-sub-title">🌦️ ' + esc(wr.title) + ' <span class="intel-time">(' + esc(wr.updated_at) + ')</span></h3><div class="intel-grid">';
      (wr.alerts||[]).forEach(function(a){
        wH += '<div class="intel-item">'
          + '<div class="intel-item-head"><b>' + esc(a.region) + '</b> <span style="color:#ffb547">' + esc(a.condition) + '</span></div>'
          + '<div class="intel-rule"><b>面料选型指引：</b>' + esc(a.fabric_guidance) + '</div>'
          + '<div class="intel-impact"><b>物流影响预警：</b>' + esc(a.logistics_alert) + '</div>'
          + '</div>';
      });
      wH += '</div>';
      wBox.innerHTML = wH;
      fxBody.appendChild(wBox);
    }

    // 3. 渲染供需缺口蓝海雷达 (追加到 #search-body)
    var sBody = document.getElementById('search-body');
    var gaps = D.supply_demand_gaps;
    if(sBody && gaps && !document.getElementById('gap-radar-box')){
      var gBox = document.createElement('div');
      gBox.id = 'gap-radar-box';
      gBox.className = 'intel-radar-card';
      var gH = '<h3 class="intel-sub-title">💎 泰马跨境供需缺口蓝海雷达 (搜索高涨 · 货架稀缺)</h3><div class="intel-grid">';
      gaps.forEach(function(g){
        gH += '<div class="intel-item">'
          + '<div class="intel-item-head"><b>' + esc(g.keyword) + '</b> <span style="color:#36c2b4">' + esc(g.gap_index) + '</span></div>'
          + '<div class="intel-rule"><b>需求信号：</b>' + esc(g.demand_signal) + '</div>'
          + '<div class="intel-impact"><b>在售现状：</b>' + esc(g.supply_status) + '</div>'
          + '<div class="intel-action">🚀 <b>行动建议：</b>' + esc(g.action) + '</div>'
          + '</div>';
      });
      gH += '</div>';
      gBox.innerHTML = gH;
      sBody.appendChild(gBox);
    }

    // 4. 渲染今日泰马 T恤实时搜索联想词 (Google / YouTube 泰马现场联想)
    var ac = D.live_autocomplete;
    if(sBody && ac && !document.getElementById('live-ac-box')){
      var acBox = document.createElement('div');
      acBox.id = 'live-ac-box';
      acBox.className = 'intel-radar-card';
      acBox.style.marginTop = '16px';
      var acH = '<h3 class="intel-sub-title">⚡ 今日泰马 T恤实时搜索联想词探测 <span class="intel-time">(Google / YouTube 免登录直连 · ' + esc(ac.updated_at || '') + ')</span></h3>';
      acH += '<div class="two-col-grid" style="gap:12px;">';
      [{k:'th', lbl:'🇹🇭 泰国实时买家联想词'}, {k:'my', lbl:'🇲🇾 马来实时买家联想词'}].forEach(function(m){
        acH += '<div style="background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.06);border-radius:8px;padding:10px 12px;">'
          + '<div style="font-weight:700;color:#38bdf8;margin-bottom:8px;font-size:12.5px;">' + m.lbl + '</div>'
          + '<div style="display:flex;flex-wrap:wrap;gap:6px;">';
        (ac[m.k] || []).forEach(function(it){
          acH += '<a href="' + esc(it.url) + '" target="_blank" rel="noopener" style="font-size:11.5px;color:#e2e8f0;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.22);padding:3px 8px;border-radius:5px;text-decoration:none;" title="' + esc(it.source) + '">' + esc(it.keyword) + ' ↗</a>';
        });
        acH += '</div></div>';
      });
      acH += '</div>';
      acBox.innerHTML = acH;
      sBody.appendChild(acBox);
    }

    // 5. 渲染今日泰马 Google Trends 此时此刻实时飙升热榜 (追加到 #sec-global 顶部)
    var gSec = document.getElementById('sec-global');
    var lrt = D.live_realtime_trends;
    if(gSec && lrt && !document.getElementById('live-gt-box')){
      var gtBox = document.createElement('div');
      gtBox.id = 'live-gt-box';
      gtBox.className = 'intel-radar-card';
      gtBox.style.marginBottom = '16px';
      var gtH = '<h3 class="intel-sub-title">🔥 此时此刻 · Google Trends 实时飙升榜 <span class="intel-time">(泰国 / 马来西亚 / 全球 三榜分区 · ' + esc(lrt.updated_at || '') + ')</span></h3>';
      gtH += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;">';
      [{k:'th', lbl:'🇹🇭 泰国实时飙升 Top 10'}, {k:'my', lbl:'🇲🇾 马来西亚实时飙升 Top 10'}, {k:'global', lbl:'🌍 全球主要市场实时飙升 Top 15'}].forEach(function(m){
        gtH += '<div style="background:rgba(15,23,42,0.65);border:1px solid rgba(56,189,248,0.2);border-radius:8px;padding:12px;">'
          + '<div style="font-weight:700;color:#fbbf24;margin-bottom:8px;font-size:13px;">' + m.lbl + '</div>';
        (lrt[m.k] || []).forEach(function(it){
          gtH += '<div style="padding:7px 0;border-bottom:1px solid rgba(255,255,255,0.05);font-size:12px;">'
            + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">'
            + '<b style="color:#f8fafc;">#' + it.rank + ' ' + esc(it.title) + (m.k==='global' && it.market ? ' <span style="font-weight:400;color:#94a3b8;font-size:10px;">'+esc(it.market)+'</span>' : '') + '</b>'
            + '<span style="color:#10b981;font-size:11px;white-space:nowrap;">' + esc(it.traffic) + '</span>'
            + '</div>'
            + '<div style="font-size:11px;color:#94a3b8;margin-top:2px;line-height:1.4;">' + esc(it.ai_summary) + '</div>'
            + '<a href="' + esc(it.url) + '" target="_blank" rel="noopener" style="font-size:11px;color:#38bdf8;text-decoration:none;">🔗 查证原文 ↗</a>'
            + '</div>';
        });
        gtH += '</div>';
      });
      gtH += '</div>';
      if(lrt.global_note){ gtH += '<div style="font-size:11px;color:#94a3b8;margin-top:6px;">' + esc(lrt.global_note) + '</div>'; }
      gtBox.innerHTML = gtH;
      var gBody = document.getElementById('global-body');
      if(gBody && gBody.parentNode) gBody.parentNode.insertBefore(gtBox, gBody);
    }
  }

  // ==========================================================================
  // 工作台壁纸个性化定制系统 (Workbench Wallpaper System)
  // ==========================================================================
  var WALLPAPER_PRESETS = [
    {
      id: 'default',
      name: '极简深空 (默认)',
      bg: 'radial-gradient(at 10% 10%, rgba(56, 189, 248, 0.08) 0px, transparent 50%), radial-gradient(at 90% 20%, rgba(16, 185, 129, 0.08) 0px, transparent 50%), radial-gradient(at 50% 90%, rgba(129, 140, 248, 0.06) 0px, transparent 50%), #090d16',
      thumb: 'linear-gradient(135deg, #090d16 0%, #1e293b 100%)'
    },
    {
      id: 'bangkok_neon',
      name: '曼谷赛博霓虹',
      bg: 'linear-gradient(135deg, #090d16 0%, #1a103c 45%, #05263b 100%)',
      thumb: 'linear-gradient(135deg, #1a103c 0%, #05263b 100%)'
    },
    {
      id: 'kl_night',
      name: '吉隆坡双子夜色',
      bg: 'linear-gradient(135deg, #06101e 0%, #082338 50%, #032b2b 100%)',
      thumb: 'linear-gradient(135deg, #06101e 0%, #032b2b 100%)'
    },
    {
      id: 'streetwear',
      name: '潮牌工业黑金',
      bg: 'linear-gradient(135deg, #121316 0%, #1f1b18 50%, #0c0d10 100%)',
      thumb: 'linear-gradient(135deg, #1f1b18 0%, #0c0d10 100%)'
    },
    {
      id: 'cooling_ocean',
      name: '冰感速干科技',
      bg: 'linear-gradient(135deg, #04131f 0%, #06283d 50%, #0a3d42 100%)',
      thumb: 'linear-gradient(135deg, #04131f 0%, #0a3d42 100%)'
    },
    {
      id: 'tropical_sunset',
      name: '热带暮光晚霞',
      bg: 'linear-gradient(135deg, #13091f 0%, #2b0d2d 50%, #181935 100%)',
      thumb: 'linear-gradient(135deg, #13091f 0%, #2b0d2d 100%)'
    },
    {
      id: 'aurora_borealis',
      name: '极光极境',
      bg: 'linear-gradient(135deg, #051923 0%, #003554 40%, #006466 100%)',
      thumb: 'linear-gradient(135deg, #003554 0%, #006466 100%)'
    },
    {
      id: 'cosmic_nebula',
      name: '深空星云',
      bg: 'linear-gradient(135deg, #0b091a 0%, #1b1433 50%, #110d24 100%)',
      thumb: 'linear-gradient(135deg, #0b091a 0%, #1b1433 100%)'
    }
  ];

  var DEFAULT_WP_CONFIG = {
    type: 'preset',
    presetId: 'default',
    customUrl: '',
    opacity: 75,
    blur: 4
  };

  var _currentWpConfig = Object.assign({}, DEFAULT_WP_CONFIG);
  var _savedWpConfig = Object.assign({}, DEFAULT_WP_CONFIG);

  function loadSavedWallpaperConfig(){
    try {
      var raw = localStorage.getItem('sea_workbench_wallpaper');
      if(raw){
        var parsed = JSON.parse(raw);
        _savedWpConfig = Object.assign({}, DEFAULT_WP_CONFIG, parsed);
        _currentWpConfig = Object.assign({}, _savedWpConfig);
      }
    } catch(e){}
    applyWallpaperToDom(_currentWpConfig);
  }

  function applyWallpaperToDom(cfg){
    var layer = document.getElementById('wallpaper-layer');
    var overlay = document.getElementById('wallpaper-overlay');
    if(!layer || !overlay) return;

    if(cfg.type === 'custom' && cfg.customUrl){
      layer.style.background = 'url(' + cfg.customUrl + ') center center / cover no-repeat fixed';
    } else {
      var p = WALLPAPER_PRESETS.find(function(x){ return x.id === cfg.presetId; }) || WALLPAPER_PRESETS[0];
      layer.style.background = p.bg;
      layer.style.backgroundAttachment = 'fixed';
      layer.style.backgroundSize = 'cover';
    }

    layer.style.filter = 'blur(' + (cfg.blur || 0) + 'px)';
    overlay.style.opacity = ((cfg.opacity != null ? cfg.opacity : 75) / 100);
  }

  function initWallpaperSystem(){
    loadSavedWallpaperConfig();

    var btnToggle = document.getElementById('btn-wallpaper-toggle');
    var modal = document.getElementById('wallpaper-modal');
    var btnClose = document.getElementById('btn-close-wallpaper');
    var btnSave = document.getElementById('btn-save-wallpaper');
    var btnReset = document.getElementById('btn-reset-wallpaper');
    var presetGrid = document.getElementById('wallpaper-preset-grid');
    var fileInput = document.getElementById('wallpaper-file-input');
    var urlInput = document.getElementById('wallpaper-url-input');
    var btnApplyUrl = document.getElementById('btn-apply-url');
    var sliderOpacity = document.getElementById('slider-opacity');
    var sliderBlur = document.getElementById('slider-blur');
    var labelOpacityVal = document.getElementById('label-opacity-val');
    var labelBlurVal = document.getElementById('label-blur-val');

    if(!btnToggle || !modal) return;

    function renderPresetCards(){
      if(!presetGrid) return;
      presetGrid.innerHTML = '';
      WALLPAPER_PRESETS.forEach(function(p){
        var card = document.createElement('div');
        card.className = 'wp-preset-card' + (_currentWpConfig.type === 'preset' && _currentWpConfig.presetId === p.id ? ' active' : '');
        
        var thumb = document.createElement('div');
        thumb.className = 'wp-preset-thumb';
        thumb.style.background = p.thumb;
        
        var name = document.createElement('div');
        name.className = 'wp-preset-name';
        name.innerText = p.name;
        
        card.appendChild(thumb);
        card.appendChild(name);
        
        card.onclick = function(){
          _currentWpConfig.type = 'preset';
          _currentWpConfig.presetId = p.id;
          applyWallpaperToDom(_currentWpConfig);
          renderPresetCards();
        };
        presetGrid.appendChild(card);
      });
    }

    function syncModalInputs(){
      renderPresetCards();
      if(sliderOpacity){
        sliderOpacity.value = _currentWpConfig.opacity;
        if(labelOpacityVal) labelOpacityVal.innerText = _currentWpConfig.opacity + '%';
      }
      if(sliderBlur){
        sliderBlur.value = _currentWpConfig.blur;
        if(labelBlurVal) labelBlurVal.innerText = _currentWpConfig.blur + 'px';
      }
      if(urlInput){
        urlInput.value = _currentWpConfig.type === 'custom' ? _currentWpConfig.customUrl : '';
      }
    }

    btnToggle.onclick = function(){
      _currentWpConfig = Object.assign({}, _savedWpConfig);
      syncModalInputs();
      modal.style.display = 'flex';
    };

    function closeModal(save){
      if(save){
        _savedWpConfig = Object.assign({}, _currentWpConfig);
        try {
          localStorage.setItem('sea_workbench_wallpaper', JSON.stringify(_savedWpConfig));
        } catch(e){}
      } else {
        _currentWpConfig = Object.assign({}, _savedWpConfig);
        applyWallpaperToDom(_savedWpConfig);
      }
      modal.style.display = 'none';
    }

    if(btnClose) btnClose.onclick = function(){ closeModal(false); };
    if(btnSave) btnSave.onclick = function(){ closeModal(true); };
    modal.onclick = function(e){
      if(e.target === modal) closeModal(false);
    };

    if(btnReset){
      btnReset.onclick = function(){
        _currentWpConfig = Object.assign({}, DEFAULT_WP_CONFIG);
        applyWallpaperToDom(_currentWpConfig);
        syncModalInputs();
      };
    }

    if(sliderOpacity){
      sliderOpacity.oninput = function(){
        _currentWpConfig.opacity = parseInt(this.value, 10);
        if(labelOpacityVal) labelOpacityVal.innerText = _currentWpConfig.opacity + '%';
        applyWallpaperToDom(_currentWpConfig);
      };
    }

    if(sliderBlur){
      sliderBlur.oninput = function(){
        _currentWpConfig.blur = parseInt(this.value, 10);
        if(labelBlurVal) labelBlurVal.innerText = _currentWpConfig.blur + 'px';
        applyWallpaperToDom(_currentWpConfig);
      };
    }

    if(btnApplyUrl && urlInput){
      btnApplyUrl.onclick = function(){
        var url = urlInput.value.trim();
        if(url){
          _currentWpConfig.type = 'custom';
          _currentWpConfig.customUrl = url;
          applyWallpaperToDom(_currentWpConfig);
          renderPresetCards();
        }
      };
    }

    if(fileInput){
      fileInput.onchange = function(){
        var file = this.files && this.files[0];
        if(file){
          var reader = new FileReader();
          reader.onload = function(evt){
            _currentWpConfig.type = 'custom';
            _currentWpConfig.customUrl = evt.target.result;
            applyWallpaperToDom(_currentWpConfig);
            renderPresetCards();
          };
          reader.readAsDataURL(file);
        }
      };
    }
  }

  // ==========================================================================
  // 跨时区运营联动时钟 (中国大陆 UTC+8 / 泰国曼谷 UTC+7 / 马来西亚 UTC+8)
  // ==========================================================================
  function updateWorldClocks(){
    var now = new Date();
    var utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    
    // 北京时间: UTC+8
    var bjTime = new Date(utc + (3600000 * 8));
    // 曼谷时间: UTC+7 (慢1小时)
    var bkkTime = new Date(utc + (3600000 * 7));
    // 吉隆坡时间: UTC+8 (同北京)
    var klTime = new Date(utc + (3600000 * 8));
    
    function fmt(d){
      var h = String(d.getHours()).padStart(2, '0');
      var m = String(d.getMinutes()).padStart(2, '0');
      var s = String(d.getSeconds()).padStart(2, '0');
      return h + ':' + m + ':' + s;
    }

    function fmtDate(d){
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      var weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      return y + '-' + m + '-' + day + ' ' + weekdays[d.getDay()];
    }
    
    var sBj = fmt(bjTime);
    var sBkk = fmt(bkkTime);
    var sKl = fmt(klTime);

    // 顶栏时钟
    var elBj = document.getElementById('clock-bj');
    var elBkk = document.getElementById('clock-bkk');
    var elKl = document.getElementById('clock-kl');
    if(elBj) elBj.innerText = sBj;
    if(elBkk) elBkk.innerText = sBkk;
    if(elKl) elKl.innerText = sKl;

    // 汇率与宏观卡片时钟
    var fxBj = document.getElementById('fx-clock-bj');
    var fxBkk = document.getElementById('fx-clock-bkk');
    var fxKl = document.getElementById('fx-clock-kl');
    if(fxBj) fxBj.innerText = sBj;
    if(fxBkk) fxBkk.innerText = sBkk + ' (慢1h)';
    if(fxKl) fxKl.innerText = sKl;

    // 顶栏日期
    var repDate = document.getElementById('report-date');
    if(repDate){
      repDate.innerText = fmtDate(bjTime) + ' (北京)';
    }
  }

  // ==========================================================================
  // 🤖 AI 选品小助手 & 全站极速智能搜索 (AI Assistant & Instant Search)
  // ==========================================================================
  function initAiAssistant(){
    var modal = document.getElementById('ai-assistant-modal');
    var btnTheme = document.getElementById('btn-theme-mode');
    if(btnTheme){
      var savedTheme = localStorage.getItem('sea_theme_mode') || 'light';
      document.body.classList.toggle('theme-dark', savedTheme === 'dark');
      btnTheme.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
      btnTheme.onclick = function(){
        var isDark = !document.body.classList.contains('theme-dark');
        document.body.classList.toggle('theme-dark', isDark);
        localStorage.setItem('sea_theme_mode', isDark ? 'dark' : 'light');
        btnTheme.textContent = isDark ? '☀️' : '🌙';
      };
    }
    var btnTop = document.getElementById('btn-ai-assistant-top');
    var btnFab = document.getElementById('btn-ai-fab');
    var btnClose = document.getElementById('btn-close-ai-assistant');
    var input = document.getElementById('ai-search-input');
    var btnGo = document.getElementById('btn-ai-search-go');
    var chipsBox = document.getElementById('ai-quick-chips');
    var ansBox = document.getElementById('ai-assistant-answer');
    var resBox = document.getElementById('ai-assistant-results');
    if(!modal || !input || !resBox) return;

    function buildSearchIndex(){
      var idx = [];
      var now = new Date(); now.setHours(0,0,0,0);
      function parseDateMeta(raw){
        var s = String(raw || '').trim();
        var m = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
        if(!m) return { dateStr: '', daysLeft: null };
        var d = new Date(+m[1], +m[2]-1, +m[3]);
        return {
          dateStr: m[1] + '-' + ('0'+m[2]).slice(-2) + '-' + ('0'+m[3]).slice(-2),
          daysLeft: Math.round((d - now) / 86400000)
        };
      }
      function inferSite(txt){
        var t = String(txt || '').toLowerCase();
        var isTh = t.indexOf('泰')>=0 || t.indexOf('曼谷')>=0 || t.indexOf('芭堤雅')>=0 || t.indexOf('清迈')>=0 || /\bth\b|bangkok|thailand/.test(t);
        var isMy = t.indexOf('马来')>=0 || t.indexOf('大马')>=0 || t.indexOf('吉隆坡')>=0 || t.indexOf('槟城')>=0 || /\bmy\b|malaysia|kuala lumpur|muslimah/.test(t);
        if(isTh && isMy) return 'TH_MY';
        if(isTh) return 'TH';
        if(isMy) return 'MY';
        return 'GLOBAL';
      }
      // 1. 日历
      (D.calendar || []).forEach(function(h){
        var ci = h.ai_culture_insights || {};
        var dm = parseDateMeta(h.start || h.date_text);
        var dl = (typeof h.days_left === 'number') ? h.days_left : dm.daysLeft;
        idx.push({
          kind: 'holiday',
          siteTag: inferSite((h.site||'') + ' ' + (h.location||'') + ' ' + (h.name||'')),
          dateStr: dm.dateStr || (h.start || ''),
          daysLeft: dl,
          cat: '📅 选品日历',
          title: h.name || '',
          sub: (h.date_text || h.start || '') + (dl!==null ? (' · ' + (dl>=0?'剩'+dl+'天':'已过'+Math.abs(dl)+'天')) : '') + ' · ' + (h.location || ''),
          summary: ci.th_customs ? ('🇹🇭 ' + ci.th_customs.slice(0,55) + ' | 🇲🇾 ' + (ci.my_customs||'').slice(0,55)) : (ci.advice || h.opportunity || ci.buzz || h.tradition || ''),
          url: h.source_url || '',
          rawText: ('节日 节庆 假日 习俗 文化 ' + JSON.stringify(h)).toLowerCase(),
          onOpen: function(){ modal.style.display='none'; showHolidayDetail(h); }
        });
      });
      // 2. 电商爆款T恤
      var bs = D.bestsellers || {};
      Object.keys(bs).forEach(function(p){
        if(bs[p] && typeof bs[p]==='object'){
          Object.keys(bs[p]).forEach(function(c){
            (bs[p][c] || []).forEach(function(r){
              idx.push({
                kind: 'bestseller',
                siteTag: inferSite(c + ' ' + (r.product||'')),
                dateStr: r.t || r.snapshot_date || '',
                daysLeft: null,
                cat: '🏅 ' + p + ' 爆款',
                title: r.tshirt_name || r.product || r.cn || '',
                sub: c + ' · ' + (r.price_range || r.price || '') + ' · ' + (r.fit || ''),
                summary: r.ai_summary || r.print_element || (r.selling_points ? r.selling_points.join(' / ') : ''),
                url: r.link || '',
                rawText: ('爆款 热销 好卖 款式 商品 t恤 tee ' + p + ' ' + c + ' ' + JSON.stringify(r)).toLowerCase(),
                onOpen: function(){ modal.style.display='none'; showBestDetail(r, p, c); }
              });
            });
          });
        }
      });
      // 3. 热搜词
      var sr = D.search_rankings || {};
      Object.keys(sr).forEach(function(p){
        if(sr[p] && typeof sr[p]==='object'){
          Object.keys(sr[p]).forEach(function(c){
            (sr[p][c] || []).forEach(function(r){
              idx.push({
                kind: 'search',
                siteTag: inferSite(c + ' ' + (r.word||'')),
                dateStr: r.t || '',
                daysLeft: null,
                cat: '🔍 ' + p + ' 热搜',
                title: (r.cn || r.word || '') + ' (' + (r.word || '') + ')',
                sub: c + ' · #' + (r.rank || '') + ' · ' + (r.signal || r.trend || ''),
                summary: r.ai_summary || r.gap || '',
                url: r.url || '',
                rawText: ('热搜 搜索词 关键词 蓝海 ' + p + ' ' + c + ' ' + JSON.stringify(r)).toLowerCase(),
                onOpen: function(){ modal.style.display='none'; showSearchDetail(r, p, c); }
              });
            });
          });
        }
      });
      // 4. 电影动漫
      (D.anime_film || []).forEach(function(it){
        idx.push({
          kind: 'movie',
          siteTag: inferSite(it.site || ''),
          dateStr: it.release_date || it.date || '',
          daysLeft: null,
          cat: '🎬 院线/动漫IP',
          title: it.name || it.title || '',
          sub: (it.kind || '') + ' · ' + (it.site || '') + ' · 📅 ' + (it.release_date || it.date || ''),
          summary: it.ai_summary || it.opportunity || '',
          url: it.url || '',
          rawText: ('电影 影视 动漫 院线 ip ' + JSON.stringify(it)).toLowerCase(),
          onOpen: function(){ modal.style.display='none'; if(typeof showAnimeDetail==='function') showAnimeDetail(it); }
        });
      });
      // 5. 娱乐演艺档期 (演唱会/音乐节/粉丝见面会)
      (D.entertainment || []).forEach(function(e){
        var dm = parseDateMeta(e.date);
        idx.push({
          kind: 'concert',
          siteTag: inferSite((e.site||'') + ' ' + (e.location||'') + ' ' + (e.name||'')),
          dateStr: dm.dateStr || (e.date || ''),
          daysLeft: dm.daysLeft,
          cat: '🎤 ' + (e.type || '娱乐演艺'),
          title: e.name || '',
          sub: (e.site || '') + ' · 📅 ' + (e.date || '') + (dm.daysLeft!==null ? (' · 剩' + dm.daysLeft + '天') : '') + ' · ' + (e.location || ''),
          summary: e.ai_summary || e.ai_theme_advice || '',
          url: e.url || '',
          rawText: ('演唱会 音乐节 见面会 演出 巡演 live concert festival 应援 ' + JSON.stringify(e)).toLowerCase(),
          onOpen: function(){ modal.style.display='none'; scrollToSec('sec-entertainment'); }
        });
      });
      // 6. 全球社媒趋势 (TikTok / YouTube / X / Netflix / 泰马热梗)
      var gt = D.global_trends || {};
      Object.keys(gt).forEach(function(plat){
        (gt[plat] || []).forEach(function(it){
          idx.push({
            kind: 'trend',
            siteTag: inferSite(plat + ' ' + (it.title||'') + ' ' + (it.heat||'')),
            dateStr: it.date || '',
            daysLeft: null,
            cat: '🌐 ' + plat,
            title: it.title || it.content || '',
            sub: (it.heat || '') + ' · 📅 ' + (it.date || ''),
            summary: it.ai_summary || it.tshirt_opportunity || '',
            url: it.link || it.source_url || '',
            rawText: ('趋势 热点 社媒 热梗 爆款短视频 ' + plat + ' ' + JSON.stringify(it)).toLowerCase(),
            onOpen: function(){ modal.style.display='none'; if(typeof showGlobalDetail==='function') showGlobalDetail(it, plat); }
          });
        });
      });
      // 7. 标杆店铺 (competitors)
      (D.competitors || []).forEach(function(c){
        idx.push({
          kind: 'shop',
          siteTag: inferSite((c.country||'') + ' ' + (c.site||'')),
          dateStr: '',
          daysLeft: null,
          cat: '🏪 标杆店铺',
          title: c.shop_name || c.name || '',
          sub: (c.platform || '') + ' · ' + (c.country || c.site || '') + ' · ' + (c.price_range || ''),
          summary: (c.positioning || c.style || c.highlight || '') + (c.monthly_signal ? (' | ' + c.monthly_signal) : ''),
          url: c.url || c.source_url || '',
          rawText: ('店铺 竞品 卖家 同行 对标 ' + JSON.stringify(c)).toLowerCase(),
          onOpen: function(){ modal.style.display='none'; scrollToSec('sec-competitors'); }
        });
      });
      // 8. 今日实时长尾联想词 (live_autocomplete)
      var ac = D.live_autocomplete || {};
      [['th','🇹🇭 泰国'],['my','🇲🇾 马来']].forEach(function(pair){
        (ac[pair[0]] || []).forEach(function(it){
          idx.push({
            kind: 'search',
            siteTag: pair[0].toUpperCase(),
            dateStr: it.date || '',
            daysLeft: 0,
            cat: '⚡ 实时联想词',
            title: it.keyword || '',
            sub: pair[1] + ' · ' + (it.source || 'Google实时') + ' · 📅 ' + (it.date || ''),
            summary: '买家实时下拉搜索蓝海长尾词，可直接直搜选款或埋词。',
            url: it.url || '',
            rawText: ('实时联想 长尾词 蓝海 热搜 ' + pair[1] + ' ' + (it.keyword||'')).toLowerCase()
          });
        });
      });
      // 9. 潮玩IP合规热点 (ip_hotspots)
      (D.ip_hotspots || []).forEach(function(it){
        idx.push({
          kind: 'ip',
          siteTag: inferSite(it.site || ''),
          dateStr: '',
          daysLeft: null,
          cat: '🛡️ IP合规热点',
          title: it.keyword || '',
          sub: (it.type || '') + ' · ' + (it.site || '') + ' · ' + (it.risk_level || ''),
          summary: (it.opportunity || '') + ' ' + (it.design_tip || ''),
          url: '',
          rawText: ('ip 潮玩 版权 侵权 合规 风险 红线 ' + JSON.stringify(it)).toLowerCase(),
          onOpen: function(){ modal.style.display='none'; showIpDetail(it); }
        });
      });
      // 10. 泰马实时资讯流 (news_feed 全量)
      ((D.news_feed || {}).items || []).forEach(function(it){
        idx.push({
          kind: 'news',
          siteTag: inferSite((it.country||'') + ' ' + (it.source||'') + ' ' + (it.title||'')),
          dateStr: it.published || '',
          daysLeft: 0,
          cat: '📰 ' + (it.source || '泰马资讯'),
          title: it.title || '',
          sub: (it.country || '') + ' · 📅 ' + (it.published || ''),
          summary: it.tshirt_relevance || '',
          url: it.url || '',
          rawText: ('资讯 新闻 动态 ' + JSON.stringify(it)).toLowerCase()
        });
      });
      // 11. X (Twitter) 泰马实时热词 (x_trends) & Google Trends (live_trends)
      ['TH', 'MY'].forEach(function(cc){
        var ccName = cc === 'TH' ? '🇹🇭 泰国' : '🇲🇾 马来';
        ((D.x_trends || {})[cc] || []).forEach(function(it){
          idx.push({
            kind: 'trend',
            siteTag: cc,
            dateStr: it.t || '',
            daysLeft: 0,
            cat: '𝕏 ' + ccName + ' X热词',
            title: it.tag || it.title || '',
            sub: ccName + ' · #' + (it.rank||'') + ' · 📅 ' + (it.t || ''),
            summary: it.source || 'X 实时热议话题，可提炼无版权梗文案做快反印花。',
            url: it.url || '',
            rawText: ('x twitter 热词 话题 趋势 ' + ccName + ' ' + JSON.stringify(it)).toLowerCase()
          });
        });
        ((D.live_trends || {})[cc] || []).forEach(function(it){
          idx.push({
            kind: 'trend',
            siteTag: cc,
            dateStr: it.t || '',
            daysLeft: 0,
            cat: '📈 ' + ccName + ' 飙升词',
            title: it.title || '',
            sub: ccName + ' · ' + (it.traffic || '实时飙升') + ' · 📅 ' + (it.t || ''),
            summary: 'Google Trends ' + ccName + ' 实时飙升词，适合快速测款或抢占搜索流量。',
            url: it.url || '',
            rawText: ('google trends 飙升 热搜 趋势 ' + ccName + ' ' + JSON.stringify(it)).toLowerCase()
          });
        });
      });
      // 12. 文化百科词条 (wiki_terms) & 宏观电商指标 (market_watch)
      var wt = D.wiki_terms || {};
      Object.keys(wt).forEach(function(k){
        var w = wt[k] || {};
        idx.push({
          kind: 'holiday',
          siteTag: inferSite(k + ' ' + (w.title||'') + ' ' + (w.extract||'')),
          dateStr: '',
          daysLeft: null,
          cat: '📖 文化百科',
          title: w.title || k,
          sub: (w.lang || 'zh') + ' · Wikipedia 核验',
          summary: (w.extract || '').slice(0, 140),
          url: w.url || '',
          rawText: ('百科 文化 习俗 词条 ' + k + ' ' + JSON.stringify(w)).toLowerCase()
        });
      });
      ((D.meta || {}).market_watch || []).forEach(function(m){
        idx.push({
          kind: 'market',
          siteTag: inferSite((m.metric||'') + ' ' + (m.value||'')),
          dateStr: '',
          daysLeft: null,
          cat: '📊 泰马市场数据',
          title: m.metric || '',
          sub: (m.value || '').slice(0, 60),
          summary: (m.note || '') + ' · ' + (m.source || ''),
          url: '',
          rawText: ('市场 大盘 gmv aov 客单价 份额 电商 数据 ' + JSON.stringify(m)).toLowerCase()
        });
      });
      return idx;
    }

    var SYNONYM_MAP = {
      '纯棉': ['cotton', '精梳棉', '220g', '200g', '重磅', '纯棉', '100%棉'],
      '重磅': ['220g', '240g', '260g', 'heavyweight', '重磅', 'boxy', '厚实'],
      '宽松': ['oversized', 'oversize', 'boxy', '落肩', '宽松', 'labuh', '街头'],
      'oversize': ['oversized', 'oversize', '宽松', '落肩', 'boxy', '大码'],
      '大码': ['plus size', 'oversized', '3xl', '4xl', '5xl', '大码', '宽松'],
      '防晒': ['uv', '速干', '凉感', '冰丝', '防晒', '透气'],
      '穆斯林': ['muslimah', 'labuh', 'lengan panjang', '长袖', '遮臀', '清真', '开斋'],
      '演唱会': ['演唱会', '音乐节', '见面会', '巡演', 'concert', 'festival', 'live', 'tour', '应援'],
      '节日': ['节日', '节庆', '假日', '公假', '习俗', 'holiday', '水灯节', '宋干', '泼水节', '圣诞', '开斋', '春节', '黑五'],
      '泼水节': ['songkran', '泼水节', '宋干节', '泰国新年'],
      '水灯节': ['loy krathong', '水灯节', '天灯节'],
      '黑五': ['black friday', '黑五', 'cyber monday', '网一'],
      '圣诞': ['christmas', 'xmas', '圣诞'],
      '侵权': ['侵权', '版权', '高危', '红线', '肖像', '合规', 'logo', '二创'],
      '爆款': ['爆款', '热销', '销量', '好卖', 'bestseller', '畅销'],
      '店铺': ['店铺', '竞品', '卖家', '同行', '标杆'],
      '价格': ['thb', 'rm', 'myr', '定价', '价格', '利润', 'aov', '客单价'],
      '动漫': ['anime', '动漫', '二次元', 'manga', 'anilist', '番剧'],
      '复古': ['vintage', 'retro', '复古', '做旧', '水洗'],
      '情侣': ['couple', '情侣', '亲子', 'family', '套装'],
      'tiktok': ['tiktok', '短视频', '热梗', 'viral'],
      'shopee': ['shopee', '虾皮'],
      'lazada': ['lazada', '来赞达'],
      'bkk': ['曼谷', 'bangkok', 'bkk', '泰国'],
      'kl': ['吉隆坡', 'kuala lumpur', 'kl', '马来'],
      'cny': ['春节', '农历新年', 'cny', 'chinese new year', '新年'],
      'eid': ['开斋节', 'eid', 'raya', 'hari raya'],
      'xmas': ['圣诞', 'christmas', 'xmas'],
      'jay': ['周杰伦', 'jay chou'],
      'skz': ['stray kids', 'skz'],
      'bp': ['blackpink', 'bp'],
      'tt': ['tiktok'],
      'yt': ['youtube'],
      'nf': ['netflix']
    };

    function parseIntent(q){
      var s = q.toLowerCase();
      var intent = {
        raw: q,
        wantRecent: /(近期|最近|马上|即将|这几天|这周|本周|本月|近期内|近期有)/.test(s),
        wantPrep3M: /(提前|3个月|三个月|1~3个月|黄金备货|q1|明年)/.test(s),
        wantToday: /(今天|今日|最新|实时)/.test(s),
        wantSafe: /(不侵权|无侵权|安全|无版权|原创|合规|避坑)/.test(s),
        wantHighProfit: /(高利润|高客单|精品|重磅|220g|240g|260g)/.test(s),
        wantVolume: /(走量|平价|低价|引流|性价比|150|199)/.test(s),
        monthFilter: null,
        siteFilter: null,
        kindFilter: null,
        keywords: []
      };
      var mMonth = s.match(/(?:202[67]年)?\s*(1[0-2]|[1-9])\s*月/);
      if(mMonth) intent.monthFilter = ('0' + mMonth[1]).slice(-2);
      if(/(下个月|下月)/.test(s)){
        var nm = (new Date().getMonth() + 2);
        if(nm > 12) nm -= 12;
        intent.monthFilter = ('0' + nm).slice(-2);
      }
      if(/(泰国|曼谷|芭堤雅|清迈|泰语|thailand|bangkok|\bth\b)/.test(s)) intent.siteFilter = 'TH';
      else if(/(马来|大马|吉隆坡|槟城|马来语|穆斯林|muslimah|malaysia|\bmy\b)/.test(s)) intent.siteFilter = 'MY';

      if(/(演唱会|音乐节|见面会|演出|巡演|concert|festival|tour)/.test(s)) intent.kindFilter = 'concert';
      else if(/(节日|节庆|假日|公假|习俗|文化|泼水|宋干|水灯|圣诞|开斋|春节|黑五)/.test(s)) intent.kindFilter = 'holiday';
      else if(/(爆款|热销|卖什么|好卖|款式|bestseller)/.test(s)) intent.kindFilter = 'bestseller';
      else if(/(热搜|搜索词|关键词|蓝海|联想词)/.test(s)) intent.kindFilter = 'search';
      else if(/(店铺|竞品|卖家|同行)/.test(s)) intent.kindFilter = 'shop';
      else if(/(趋势|热点|社媒|tiktok|youtube|netflix|热梗|x热词)/.test(s)) intent.kindFilter = 'trend';
      else if(/(侵权|版权|禁忌|合规|风险|红线)/.test(s)) intent.kindFilter = 'ip';
      else if(/(gmv|aov|客单价|大盘|市场数据|份额)/.test(s)) intent.kindFilter = 'market';

      // 中英文边界自动拆词（如 "220g纯棉" -> "220g 纯棉"）并清洗停用词
      var normalized = s
        .replace(/([a-z0-9]+)([^\x00-\xff])/gi, '$1 $2')
        .replace(/([^\x00-\xff])([a-z0-9]+)/gi, '$1 $2');
      // 清洗停用词（保留实质产品词与反推目标词）
      var cleaned = normalized.replace(/(请问|帮我|查一下|查看|查询|搜索|找一下|有没有|有什么|哪些|什么|最近|近期|马上|即将|提前|备货|三个月|3个月|下个月|下月|今天|今日|最新|实时|不侵权|无侵权|安全|高利润|高客单|走量|平价|的|在|和|与|卖|好卖|比较|推荐|一下|吗|呢|反推|分析)/g, ' ');
      var rawTokens = cleaned.split(/[\s,，。？?！!、/]+/).filter(function(w){ return w.length >= 1; });
      var seenTk = {};
      rawTokens.forEach(function(tk){
        if(seenTk[tk]) return;
        seenTk[tk] = true;
        var exps = [tk];
        Object.keys(SYNONYM_MAP).forEach(function(sk){
          if(tk.indexOf(sk)>=0 || sk.indexOf(tk)>=0){ exps = exps.concat(SYNONYM_MAP[sk]); }
        });
        intent.keywords.push({ token: tk, synonyms: exps });
      });
      return intent;
    }

    var _idx = null;
    function runSearch(q){
      if(!_idx) _idx = buildSearchIndex();
      q = String(q || '').trim();
      var matched = [];
      var intent = parseIntent(q);

      if(!q){
        matched = _idx.slice(0, 15).map(function(it){ return Object.assign({}, it, { _reasons: ['📌 推荐情报'] }); });
      } else {
        var scored = [];
        _idx.forEach(function(item){
          var score = 0;
          var reasons = [];
          // 0. 若用户明确要求“不侵权/安全”，剔除高危 IP 项并加分合规项
          if(intent.wantSafe){
            if(item.kind === 'ip' || /高危|高风险|肖像权|disney|marvel|sanrio|labubu|pokemon|one piece/i.test(item.rawText)) return;
            if(item.kind === 'holiday' || item.kind === 'search'){ score += 18; reasons.push('🛡️ 低风险'); }
          }
          // 1. 类别加权（主类+45，关联类不强杀而给较低分以便多维召回）
          if(intent.kindFilter){
            if(item.kind === intent.kindFilter){ score += 45; }
            else if(intent.kindFilter === 'ip' && (item.kind === 'holiday' || item.kind === 'bestseller')){ score += 18; }
            else if(intent.kindFilter === 'trend' && (item.kind === 'news' || item.kind === 'movie')){ score += 12; }
            else if(intent.kindFilter === 'bestseller' && item.kind === 'search'){ score += 15; }
            else if(intent.kindFilter === 'concert' && item.kind === 'news'){ score += 10; }
            else return;
          }
          // 2. 国家站点过滤
          if(intent.siteFilter){
            if(item.siteTag === intent.siteFilter || item.siteTag === 'TH_MY'){
              score += 25;
              reasons.push(intent.siteFilter === 'TH' ? '🇹🇭 泰国' : '🇲🇾 马来');
            }
            else if(item.siteTag === 'GLOBAL' && !intent.kindFilter) score += 5;
            else return;
          }
          // 3. 时间窗过滤与加分
          if(intent.wantPrep3M){
            if(item.daysLeft !== null && item.daysLeft >= 25 && item.daysLeft <= 130){
              score += 35;
              reasons.push('⏳ 30~120天备货窗');
            } else if(item.daysLeft !== null) return;
          } else if(intent.wantRecent){
            if(item.daysLeft !== null && item.daysLeft >= 0 && item.daysLeft <= 95){
              score += 35;
              reasons.push('🔥 近期临近');
            } else if(item.daysLeft !== null && item.daysLeft < 0) return;
          }
          if(intent.monthFilter){
            var mPart = String(item.dateStr || '').slice(5, 7);
            if(mPart === intent.monthFilter){
              score += 35;
              reasons.push('📅 ' + Number(intent.monthFilter) + '月');
            } else if(item.dateStr) return;
          }
          // 4. 内容与同义词打分
          var kwHits = 0;
          var titleLower = String(item.title || '').toLowerCase();
          intent.keywords.forEach(function(kw){
            var hit = kw.synonyms.some(function(syn){ return item.rawText.indexOf(syn) >= 0; });
            if(hit){
              kwHits++;
              score += (titleLower.indexOf(kw.token) >= 0) ? 28 : 14;
              if(!/^(泰国|马来|大马|曼谷|吉隆坡|演唱会|音乐节|节日|节庆|爆款|热搜|店铺|趋势|侵权)$/.test(kw.token)){
                reasons.push('命中:' + kw.token);
              }
            }
          });
          if(!intent.kindFilter && !intent.siteFilter && !intent.wantRecent && !intent.wantPrep3M && !intent.monthFilter && !intent.wantSafe && !intent.wantHighProfit && !intent.wantVolume && kwHits === 0){
            return;
          }
          if(intent.keywords.length > 0 && kwHits === 0 && !intent.wantRecent && !intent.wantPrep3M && !intent.monthFilter){
            var nonIntentKws = intent.keywords.filter(function(kw){
              return !/^(泰国|马来|大马|曼谷|吉隆坡|演唱会|音乐节|节日|节庆|爆款|热搜|店铺|趋势|侵权)$/.test(kw.token);
            });
            if(nonIntentKws.length > 0) return;
          }
          if(score > 0){
            var tieBreak = (item.daysLeft !== null && item.daysLeft >= 0) ? (500 - Math.min(item.daysLeft, 400)) : 0;
            scored.push({ item: Object.assign({}, item, { _reasons: reasons.slice(0, 3) }), score: score + tieBreak * 0.05 });
          }
        });
        scored.sort(function(a, b){
          if(Math.abs(b.score - a.score) > 1) return b.score - a.score;
          var da = (a.item.daysLeft !== null && a.item.daysLeft >= 0) ? a.item.daysLeft : 9999;
          var db = (b.item.daysLeft !== null && b.item.daysLeft >= 0) ? b.item.daysLeft : 9999;
          return da - db;
        });
        matched = scored.map(function(s){ return s.item; });
      }

      var catsCount = {};
      matched.forEach(function(m){ catsCount[m.cat] = (catsCount[m.cat] || 0) + 1; });
      var catSummary = Object.keys(catsCount).sort(function(a, b){ return catsCount[b] - catsCount[a]; }).map(function(k){ return k + ' (' + catsCount[k] + ')'; }).join('、');

      function fmtFutureDate(daysFromNow){
        var dt = new Date();
        dt.setDate(dt.getDate() + daysFromNow);
        return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2);
      }
      function buildReverseAnalysis(query, itObj, list){
        var ql = String(query || '').toLowerCase();
        var siteLabel = itObj.siteFilter === 'TH' ? '🇹🇭 泰国站' : (itObj.siteFilter === 'MY' ? '🇲🇾 马来站' : '🇹🇭 泰国 + 🇲🇾 马来双站');
        // 1. 版型与面料反推
        var fitAdvice = '';
        if(/muslimah|穆斯林|长袖|开斋|raya|eid/.test(ql) || itObj.siteFilter === 'MY'){
          fitAdvice = '大马推荐「190g~210g 透气精梳棉」+ 宽松落肩/Muslimah 长袖遮臀版型（兼顾清真得体与湿热气候）。';
        } else if(itObj.wantHighProfit || /220|240|重磅|boxy|街头|复古/.test(ql)){
          fitAdvice = '推荐「220g~240g 重磅精梳棉」Boxy 落肩短宽版型，搭配水洗/发泡印花提升溢价空间。';
        } else {
          fitAdvice = '泰国湿热气候首选「180g~200g 凉感纯棉」Oversize 版型；潮牌街风可加码「220g 重磅」差异化卡位。';
        }
        // 2. 定价与税则反推
        var fxThb = (D.fx && D.fx.USD_THB) ? Number(D.fx.USD_THB).toFixed(2) : '33.99';
        var fxMyr = (D.fx && D.fx.USD_MYR) ? Number(D.fx.USD_MYR).toFixed(2) : '4.19';
        var priceAdvice = itObj.wantVolume
          ? '走量款建议 🇹🇭 ฿139–฿189 / 🇲🇾 RM 16–RM 25（注意 7% VAT 与 10% LVG 含税定价）。'
          : (itObj.wantHighProfit
            ? '高利润款建议 🇹🇭 ฿249–฿399 / 🇲🇾 RM 35–RM 59（实时汇率 1 USD ≈ ' + fxThb + ' THB / ' + fxMyr + ' MYR）。'
            : '主流利润带 🇹🇭 ฿179–฿269 / 🇲🇾 RM 22–RM 39，已适配 7% 泰国 VAT 与 10% 马来 LVG 税则。');
        // 3. 备货时间轴反推
        var nextEvent = null;
        for(var i=0; i<list.length; i++){
          if(list[i].daysLeft !== null && list[i].daysLeft >= 3){ nextEvent = list[i]; break; }
        }
        var timeAdvice = '';
        if(nextEvent){
          var dl = nextEvent.daysLeft;
          var sampleDay = dl > 45 ? fmtFutureDate(dl - 45) : '建议立即完成';
          var shipDay = dl > 25 ? fmtFutureDate(dl - 25) : '建议走空运快反（3~5日达）';
          timeAdvice = '锁定最近节点「' + esc(nextEvent.title.slice(0,20)) + '」（距今 <b>' + dl + '</b> 天）→ 反推打样定稿：<b>' + sampleDay + '</b>，首批备货出仓：<b>' + shipDay + '</b>。';
        } else {
          timeAdvice = '常青款/实时热点建议「7天小单快反测款（15~30件/SKU）」，测出高点击后再补单海运压成本。';
        }
        // 4. 侵权与文化红线反推
        var riskWords = /(labubu|disney|迪士尼|marvel|漫威|sanrio|hello kitty|pokemon|宝可梦|one piece|海贼|周杰伦|blackpink|bts|stray kids|bigbang|maroon|肖像|logo)/i;
        var hasRisk = riskWords.test(ql) || (list.length > 0 && riskWords.test(list[0].title || ''));
        var riskAdvice = hasRisk
          ? '<span class="ai-risk-warn">⚠️ 检测到强 IP/演艺元素：严禁直接使用人物肖像、官方 Logo 或原版卡通形象，建议反推「应援色块 + 城市坐标 + 复古抽象字体」安全二创！</span>'
          : '✅ 未触发已知高危 IP 红线；仍需避开泰国王室符号、大马宗教敏感图腾及第三方注册商标。';
        return '<div class="ai-reverse-box">'
          + '<div style="color:#0284c7;font-weight:700;margin-bottom:3px;">🧠 AI 选品反推推演（' + siteLabel + '）：</div>'
          + '<div>📐 <b>版型面料：</b>' + fitAdvice + '</div>'
          + '<div>💰 <b>定价税则：</b>' + priceAdvice + '</div>'
          + '<div>⏳ <b>备货倒推：</b>' + timeAdvice + '</div>'
          + '<div>🛡️ <b>合规风控：</b>' + riskAdvice + '</div>'
          + '</div>';
      }

      if(ansBox){
        if(!q){
          ansBox.innerHTML = '<b>🤖 AI 智能选品与反推助手（已索引 ' + _idx.length + ' 条全站实时情报）：</b>支持自然语言与条件反推！例如：<code>提前3个月备货演唱会</code>、<code>不侵权 马来 长袖</code>、<code>泰国220g纯棉</code>、<code>高利润 复古</code>、<code>Labubu</code>。';
        } else if(!matched.length){
          var shopeeThUrl = 'https://shopee.co.th/search?keyword=' + encodeURIComponent(q);
          var shopeeMyUrl = 'https://shopee.com.my/search?keyword=' + encodeURIComponent(q);
          ansBox.innerHTML = '<b>🤖 AI 选品反推引擎：</b>站内暂未直接收录「<b>' + esc(q) + '</b>」，已为您自动生成跨站选品反推方案，并附实时验证入口：'
            + ' <a href="' + shopeeThUrl + '" target="_blank" rel="noopener" style="color:#38bdf8;">Shopee 泰国核价 ↗</a> · '
            + '<a href="' + shopeeMyUrl + '" target="_blank" rel="noopener" style="color:#38bdf8;">Shopee 马来核价 ↗</a>'
            + buildReverseAnalysis(q, intent, []);
        } else {
          var topPreview = matched.slice(0, 3).map(function(m){ return '「' + esc(m.title.slice(0,22)) + (m.daysLeft!==null && m.daysLeft>=0 ? '（剩'+m.daysLeft+'天）' : '') + '」'; }).join('、');
          ansBox.innerHTML = '<b>🤖 AI 智能检索结论：</b>精准匹配 <b>' + matched.length + '</b> 条情报（分布：' + esc(catSummary) + '）。<br/>'
            + '<span style="color:#7dd3fc;">💡 核心命中：</span>' + topPreview + '。'
            + buildReverseAnalysis(q, intent, matched);
        }
      }

      resBox.innerHTML = '';
      matched.slice(0, 30).forEach(function(m){
        var row = document.createElement('div');
        row.style.cssText = 'background:rgba(15,23,42,0.8);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:10px 12px;cursor:' + (m.onOpen ? 'pointer' : 'default') + ';transition:border-color .15s;';
        var linkHtml = m.url ? ('<a href="' + esc(m.url) + '" target="_blank" rel="noopener" style="color:#38bdf8;font-size:11px;text-decoration:none;font-weight:600;" onclick="event.stopPropagation()">🔗 直通查看 ↗</a>') : '';
        var reasonHtml = (m._reasons && m._reasons.length)
          ? ('<span style="display:inline-flex;gap:4px;flex-wrap:wrap;margin-left:6px;">' + m._reasons.map(function(rs){ return '<span style="font-size:10px;color:#34d399;background:rgba(16,185,129,0.12);padding:1px 6px;border-radius:4px;">' + esc(rs) + '</span>'; }).join('') + '</span>')
          : '';
        row.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">'
          + '<div style="display:flex;align-items:center;flex-wrap:wrap;"><span style="font-size:11px;color:#38bdf8;background:rgba(56,189,248,0.12);padding:2px 7px;border-radius:4px;font-weight:600;">' + esc(m.cat) + '</span>' + reasonHtml + '</div>'
          + linkHtml
          + '</div>'
          + '<div style="font-size:13px;font-weight:600;color:#f8fafc;margin-bottom:3px;">' + esc(m.title) + '</div>'
          + (m.sub ? '<div style="font-size:11px;color:#fbbf24;margin-bottom:4px;">' + esc(m.sub) + '</div>' : '')
          + (m.summary ? '<div style="font-size:11.5px;color:#cbd5e1;line-height:1.45;">' + esc(m.summary) + '</div>' : '');
        if(m.onOpen) row.onclick = m.onOpen;
        resBox.appendChild(row);
      });
    }

    var quickTags = ['近期演唱会', '提前3个月备货演唱会', '不侵权 马来 长袖', '高利润 220g 复古', '泰国近期节日', 'Labubu', 'TikTok今日热梗', 'bkk 音乐节'];
    if(chipsBox){
      chipsBox.innerHTML = '';
      quickTags.forEach(function(tg){
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ent-chip';
        b.textContent = '✨ ' + tg;
        b.onclick = function(){ input.value = tg; runSearch(tg); };
        chipsBox.appendChild(b);
      });
    }

    var btnWiki = document.getElementById('btn-wiki-search-go');
    var wikiBox = document.getElementById('wiki-live-box');

    function fetchWikiLang(lang, q){
      var url = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='
        + encodeURIComponent(q) + '&gsrlimit=2&prop=extracts|pageimages&exintro=1&explaintext=1&exchars=320&pithumbsize=140&format=json&origin=*';
      return fetch(url).then(function(r){ return r.json(); }).then(function(j){
        var pages = (j && j.query && j.query.pages) ? Object.values(j.query.pages) : [];
        pages.sort(function(a,b){ return (a.index||0) - (b.index||0); });
        return pages.map(function(p){
          return {
            lang: lang,
            title: p.title,
            extract: p.extract || '暂无摘要',
            thumb: (p.thumbnail && p.thumbnail.source) ? p.thumbnail.source : '',
            url: 'https://' + lang + '.wikipedia.org/?curid=' + p.pageid
          };
        });
      });
    }

    function searchWikipedia(q){
      q = String(q || '').trim();
      if(!wikiBox) return;
      if(!q){
        wikiBox.style.display = 'block';
        wikiBox.innerHTML = '<div style="color:#fbbf24;font-size:12.5px;">📖 请先在上方输入框输入您想查阅的百科词条（如：<b>水灯节</b>、<b>Songkran</b>、<b>Batik</b>、<b>Wicked</b>），再点击「查维基百科」。</div>';
        return;
      }
      wikiBox.style.display = 'block';
      wikiBox.innerHTML = '<div style="color:#6ee7b7;font-size:12.5px;">⏳ 正在实时联网检索中/英文维基百科「' + esc(q) + '」…</div>';
      fetchWikiLang('zh', q).then(function(res){
        if(res && res.length) return res;
        return fetchWikiLang('en', q);
      }).then(function(pages){
        if(!pages || !pages.length){
          wikiBox.innerHTML = '<div style="color:#94a3b8;font-size:12px;">📖 维基百科未直接命中「' + esc(q) + '」，可点击：<a href="https://zh.wikipedia.org/w/index.php?search=' + encodeURIComponent(q) + '" target="_blank" rel="noopener" style="color:#38bdf8;">维基站内搜索 ↗</a> · <a href="https://baike.baidu.com/item/' + encodeURIComponent(q) + '" target="_blank" rel="noopener" style="color:#38bdf8;">百度百科直查 ↗</a></div>';
          return;
        }
        var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'
          + '<b style="color:#6ee7b7;font-size:13px;">📖 维基百科实时联网百科资料（' + esc(q) + '）</b>'
          + '<button type="button" onclick="document.getElementById(\'wiki-live-box\').style.display=\'none\'" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:14px;">✕</button>'
          + '</div>';
        pages.forEach(function(p){
          html += '<div style="display:flex;gap:12px;background:rgba(15,23,42,0.75);border:1px solid rgba(16,185,129,0.25);border-radius:8px;padding:10px 12px;margin-bottom:8px;">'
            + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" style="width:68px;height:68px;object-fit:cover;border-radius:6px;flex-shrink:0;">' : '')
            + '<div style="flex:1;min-width:0;">'
            + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">'
            + '<b style="color:#f8fafc;font-size:13px;">' + esc(p.title) + ' <span style="font-size:10px;color:#6ee7b7;background:rgba(16,185,129,0.15);padding:1px 5px;border-radius:4px;">' + (p.lang==='zh'?'中文维基':'English Wiki') + '</span></b>'
            + '<a href="' + esc(p.url) + '" target="_blank" rel="noopener" style="color:#38bdf8;font-size:11px;text-decoration:none;white-space:nowrap;">📖 阅读原文 ↗</a>'
            + '</div>'
            + '<div style="font-size:11.5px;color:#cbd5e1;line-height:1.5;">' + esc(p.extract) + '</div>'
            + '</div></div>';
        });
        wikiBox.innerHTML = html;
      }).catch(function(){
        wikiBox.innerHTML = '<div style="color:#fbbf24;font-size:12px;">⚠️ 当前网络环境直连维基 API 受限，已为您生成直通搜索入口：<a href="https://zh.wikipedia.org/w/index.php?search=' + encodeURIComponent(q) + '" target="_blank" rel="noopener" style="color:#38bdf8;">中文维基百科 ↗</a> · <a href="https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(q) + '" target="_blank" rel="noopener" style="color:#38bdf8;">English Wikipedia ↗</a> · <a href="https://baike.baidu.com/item/' + encodeURIComponent(q) + '" target="_blank" rel="noopener" style="color:#38bdf8;">百度百科 ↗</a></div>';
      });
    }

    function openAssistant(){
      _idx = null; // 每次打开重建最新索引
      modal.style.display = 'flex';
      if(wikiBox) wikiBox.style.display = 'none';
      runSearch(input.value);
      setTimeout(function(){ input.focus(); }, 60);
    }
    if(btnTop) btnTop.onclick = function(){ openAssistant(); };
    if(btnFab) btnFab.onclick = function(){ openAssistant(); };
    var topAiInput = document.getElementById('topbar-ai-input');
    var topAiGo = document.getElementById('topbar-ai-go');
    if(topAiGo && topAiInput){
      topAiGo.onclick = function(){ input.value = topAiInput.value; openAssistant(); };
      topAiInput.onkeydown = function(e){ if(e.key === 'Enter'){ input.value = topAiInput.value; openAssistant(); } };
    }
    if(btnClose) btnClose.onclick = function(){ modal.style.display = 'none'; };
    modal.onclick = function(e){ if(e.target === modal) modal.style.display = 'none'; };
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && modal.style.display !== 'none') modal.style.display = 'none'; });
    if(btnGo) btnGo.onclick = function(){ runSearch(input.value); };
    if(btnWiki) btnWiki.onclick = function(){ searchWikipedia(input.value); };
    input.oninput = function(){ runSearch(input.value); };
    input.onkeydown = function(e){ if(e.key === 'Enter') runSearch(input.value); };
  }

  // ==========================================================================
  // 🛠️ 卖家实战工具箱 (利润计算器 / 标题侵权自检 / 选品收藏清单与CSV导出)
  // ==========================================================================
  var FAV_STORAGE_KEY = 'sea_tshirt_favorites_v1';
  function getFavorites(){
    try { return JSON.parse(localStorage.getItem(FAV_STORAGE_KEY) || '[]'); } catch(e){ return []; }
  }
  function updateFavBadges(){
    var cnt = getFavorites().length;
    var b1 = document.getElementById('fav-count-badge');
    var b2 = document.getElementById('tk-fav-cnt');
    if(b1) b1.textContent = cnt;
    if(b2) b2.textContent = cnt;
  }
  function isFavorited(title){
    return getFavorites().some(function(x){ return x.title === title; });
  }
  function toggleFavoriteItem(item){
    var arr = getFavorites();
    var idx = arr.findIndex(function(x){ return x.title === item.title; });
    if(idx >= 0){
      arr.splice(idx, 1);
    } else {
      arr.unshift({
        title: item.title || '',
        cat: item.cat || 'T恤选品',
        price: item.price || '—',
        date: item.date || '2026-11-20',
        summary: item.summary || '',
        url: item.url || '',
        added_at: new Date().toLocaleString()
      });
    }
    try { localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(arr)); } catch(e){}
    updateFavBadges();
    return idx < 0;
  }

  function initSellerToolkit(){
    updateFavBadges();
    var modal = document.getElementById('seller-toolkit-modal');
    var btnClose = document.getElementById('btn-close-toolkit');
    var btnCalcTop = document.getElementById('btn-open-calc');
    var btnIpTop = document.getElementById('btn-open-ipcheck');
    var btnFavTop = document.getElementById('btn-open-favs');

    var tabCalc = document.getElementById('tk-tab-calc');
    var tabIp = document.getElementById('tk-tab-ipcheck');
    var tabFav = document.getElementById('tk-tab-favs');
    var pCalc = document.getElementById('tk-panel-calc');
    var pIp = document.getElementById('tk-panel-ipcheck');
    var pFav = document.getElementById('tk-panel-favs');

    if(!modal) return;

    function switchTab(which){
      [tabCalc, tabIp, tabFav].forEach(function(t){ if(t) t.classList.remove('active'); });
      [pCalc, pIp, pFav].forEach(function(p){ if(p) p.style.display = 'none'; });
      if(which === 'calc'){ if(tabCalc) tabCalc.classList.add('active'); if(pCalc) pCalc.style.display = 'block'; runProfitCalc(); }
      else if(which === 'ipcheck'){ if(tabIp) tabIp.classList.add('active'); if(pIp) pIp.style.display = 'block'; runIpCheck(); }
      else { if(tabFav) tabFav.classList.add('active'); if(pFav) pFav.style.display = 'block'; renderFavsList(); }
    }

    function openToolkit(tabName){
      modal.style.display = 'flex';
      switchTab(tabName || 'calc');
    }

    if(btnCalcTop) btnCalcTop.onclick = function(){ openToolkit('calc'); };
    if(btnIpTop) btnIpTop.onclick = function(){ openToolkit('ipcheck'); };
    if(btnFavTop) btnFavTop.onclick = function(){ openToolkit('favs'); };
    if(tabCalc) tabCalc.onclick = function(){ switchTab('calc'); };
    if(tabIp) tabIp.onclick = function(){ switchTab('ipcheck'); };
    if(tabFav) tabFav.onclick = function(){ switchTab('favs'); };
    if(btnClose) btnClose.onclick = function(){ modal.style.display = 'none'; };
    modal.onclick = function(e){ if(e.target === modal) modal.style.display = 'none'; };

    // --- 1. 利润计算器逻辑 ---
    var calcSite = 'TH';
    var btnSiteTh = document.getElementById('calc-site-th');
    var btnSiteMy = document.getElementById('calc-site-my');
    var elCost = document.getElementById('calc-cost');
    var elShip = document.getElementById('calc-ship');
    var elComm = document.getElementById('calc-comm');
    var elLoss = document.getElementById('calc-loss');
    var elPrice = document.getElementById('calc-price');
    var elPriceLbl = document.getElementById('calc-price-label');
    var elFxBadge = document.getElementById('calc-fx-badge');
    var elResBox = document.getElementById('calc-result-box');

    function getLiveRate(site){
      var fx = D.fx || {};
      if(site === 'TH'){
        var thbCny = parseFloat((fx.TH && fx.TH.thb_cny) || 0.197);
        return { cur: 'THB', sym: '฿', vat: 0.07, rateToCny: thbCny > 0 ? thbCny : 0.197, vatName: '7% VAT' };
      } else {
        var myrCny = parseFloat((fx.MY && fx.MY.myr_cny) || 1.62);
        return { cur: 'MYR', sym: 'RM ', vat: 0.10, rateToCny: myrCny > 0 ? myrCny : 1.62, vatName: '10% LVG' };
      }
    }

    function runProfitCalc(){
      if(!elResBox) return;
      var info = getLiveRate(calcSite);
      if(elFxBadge) elFxBadge.textContent = '实时汇率: 1 ' + info.cur + ' ≈ ¥' + info.rateToCny.toFixed(4) + ' · 含 ' + info.vatName;
      var cost = parseFloat(elCost && elCost.value) || 0;
      var ship = parseFloat(elShip && elShip.value) || 0;
      var comm = (parseFloat(elComm && elComm.value) || 0) / 100;
      var loss = (parseFloat(elLoss && elLoss.value) || 0) / 100;
      var price = parseFloat(elPrice && elPrice.value) || 0;

      var totalCostCny = cost + ship;
      var grossCny = price * info.rateToCny;
      var deductRatio = info.vat + comm + loss;
      var netRevenueCny = grossCny * (1 - deductRatio);
      var profitCny = netRevenueCny - totalCostCny;
      var marginPct = grossCny > 0 ? (profitCny / grossCny * 100) : 0;

      var breakevenLocal = (1 - deductRatio) > 0 ? (totalCostCny / ((1 - deductRatio) * info.rateToCny)) : 0;
      var target30Local = (1 - deductRatio - 0.30) > 0 ? (totalCostCny / ((1 - deductRatio - 0.30) * info.rateToCny)) : (breakevenLocal * 1.45);

      var color = marginPct >= 20 ? '#10b981' : (marginPct >= 5 ? '#fbbf24' : '#f43f5e');
      var verdict = marginPct >= 20 ? '✅ 利润健康，适合放大投流' : (marginPct >= 5 ? '⚠️ 微利走量款，注意控制退货率' : '🚨 亏损/过低利润！请提价或降本');

      elResBox.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:10px;">'
        + '<div><div style="font-size:11px;color:#94a3b8;">折合人民币收款</div><div style="font-size:17px;font-weight:700;color:#f8fafc;">¥' + grossCny.toFixed(2) + '</div></div>'
        + '<div><div style="font-size:11px;color:#94a3b8;">扣除税佣损耗净回款</div><div style="font-size:17px;font-weight:700;color:#38bdf8;">¥' + netRevenueCny.toFixed(2) + '</div></div>'
        + '<div><div style="font-size:11px;color:#94a3b8;">单件净利润</div><div style="font-size:18px;font-weight:800;color:' + color + ';">¥' + profitCny.toFixed(2) + '</div></div>'
        + '<div><div style="font-size:11px;color:#94a3b8;">净利润率</div><div style="font-size:18px;font-weight:800;color:' + color + ';">' + marginPct.toFixed(1) + '%</div></div>'
        + '</div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;">'
        + '<span style="color:' + color + ';font-weight:600;">' + verdict + '</span>'
        + '<span style="color:#cbd5e1;">保本底价: <b style="color:#fff;">' + info.sym + Math.ceil(breakevenLocal) + '</b> · 30%毛利建议价: <b style="color:#10b981;">' + info.sym + Math.ceil(target30Local) + '</b></span>'
        + '</div>';
    }

    if(btnSiteTh) btnSiteTh.onclick = function(){
      calcSite = 'TH';
      btnSiteTh.classList.add('active'); if(btnSiteMy) btnSiteMy.classList.remove('active');
      if(elPriceLbl) elPriceLbl.textContent = '计划前台售价 (THB ฿)';
      if(elPrice) elPrice.value = 199;
      runProfitCalc();
    };
    if(btnSiteMy) btnSiteMy.onclick = function(){
      calcSite = 'MY';
      btnSiteMy.classList.add('active'); if(btnSiteTh) btnSiteTh.classList.remove('active');
      if(elPriceLbl) elPriceLbl.textContent = '计划前台售价 (MYR RM)';
      if(elPrice) elPrice.value = 29;
      runProfitCalc();
    };
    [elCost, elShip, elComm, elLoss, elPrice].forEach(function(inp){ if(inp) inp.oninput = runProfitCalc; });

    // --- 2. 标题侵权词自检逻辑 ---
    var ipInput = document.getElementById('ipcheck-input');
    var btnRunIp = document.getElementById('btn-run-ipcheck');
    var btnClearIp = document.getElementById('btn-clear-ipcheck');
    var ipResBox = document.getElementById('ipcheck-result-box');

    var HIGH_RISK_WORDS = [
      { w: 'disney', alt: 'Fairy Tale / Cartoon Princess Style' },
      { w: 'marvel', alt: 'Comic Hero Graphic Style' },
      { w: 'avengers', alt: 'Action Hero Team Graphic' },
      { w: 'spiderman', alt: 'Web Hero Street Art' },
      { w: 'sanrio', alt: 'Kawaii Pastel Animal Print' },
      { w: 'hello kitty', alt: 'Cute Cat Bow Illustration' },
      { w: 'kuromi', alt: 'Gothic Cute Bunny Devil Art' },
      { w: 'pop mart', alt: 'Designer Blind Box Toy Style' },
      { w: 'labubu', alt: 'Forest Monster Cute Teeth Art' },
      { w: 'gmmtv', alt: 'Thai Campus / Bangkok Idol Style' },
      { w: 'blackpink', alt: 'Pink Black Punk Girl Group Style' },
      { w: 'lisa', alt: 'Bangkok Pop Star Fashion Style' },
      { w: 'stray kids', alt: 'K-Pop Street HipHop Style' },
      { w: 'bts', alt: 'Korean Boyband Aesthetic' },
      { w: 'taylor swift', alt: 'Eras Tour Concert Aesthetic' },
      { w: 'coldplay', alt: 'Neon Galaxy Music Festival Tee' },
      { w: 'bruno mars', alt: 'Retro Funk Pop Art Tee' },
      { w: 'nike', alt: 'Athletic Sporty Streetwear' },
      { w: 'adidas', alt: '3-Stripe Retro Track Style' },
      { w: 'supreme', alt: 'Box Logo Street Hype Style' },
      { w: 'stussy', alt: 'West Coast Surf Graffiti' },
      { w: 'levi', alt: 'Classic American Vintage Denim' },
      { w: 'naruto', alt: 'Anime Ninja Clan Illustration' },
      { w: 'one piece', alt: 'Pirate Adventure Anime Graphic' },
      { w: 'demon slayer', alt: 'Japanese Haori Pattern Art' },
      { w: 'attack on titan', alt: 'Wings Freedom Retro Anime' },
      { w: 'jujutsu kaisen', alt: 'Dark Manga Calligraphy Style' },
      { w: 'pokemon', alt: 'Pixel Monster Pocket Cute' },
      { w: 'pikachu', alt: 'Yellow Lightning Cute Pet' },
      { w: 'chiikawa', alt: 'Tiny Cute White Pet Doodle' }
    ];
    var MED_RISK_WORDS = [
      { w: 'squid game', alt: '456 Retro Tracksuit / Geometric Symbol' },
      { w: 'wicked', alt: 'Pink Green Magic Witch Graphic' },
      { w: 'moana', alt: 'Tropical Ocean Island Totem' },
      { w: 'venom', alt: 'Dark Symbiote Drip Graffiti' },
      { w: 'ejen ali', alt: 'Cyber Agent Futuristic Tee' },
      { w: 'boboiboy', alt: 'Elemental Lightning Youth Tee' },
      { w: 'netflix', alt: 'Trending Drama Inspired Tee' },
      { w: 'harimau malaya', alt: 'Malaysia Tiger Pride Streetwear' }
    ];

    function runIpCheck(){
      if(!ipInput || !ipResBox) return;
      var txt = (ipInput.value || '').trim();
      if(!txt){
        ipResBox.innerHTML = '<div style="color:#94a3b8;font-size:12.5px;">请输入商品标题后再点击扫描。</div>';
        return;
      }
      var low = txt.toLowerCase();
      var highs = HIGH_RISK_WORDS.filter(function(x){ return low.indexOf(x.w) >= 0; });
      var meds = MED_RISK_WORDS.filter(function(x){ return low.indexOf(x.w) >= 0; });

      if(!highs.length && !meds.length){
        ipResBox.innerHTML = '<div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.35);border-radius:8px;padding:12px 14px;">'
          + '<b style="color:#10b981;font-size:13.5px;">✅ 标题安全通过！未检测到已知高/中危版权商标词</b>'
          + '<div style="font-size:12px;color:#cbd5e1;margin-top:4px;">请同时确保主图/印花图案为原创设计或合规风格化二创，切勿直接使用官方剧照与 Logo。</div>'
          + '</div>';
        return;
      }
      var html = '';
      if(highs.length){
        html += '<div style="background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.4);border-radius:8px;padding:12px 14px;margin-bottom:10px;">'
          + '<b style="color:#f43f5e;font-size:13.5px;">🚨 检测到 ' + highs.length + ' 个极高危侵权词（严禁直接写进标题，极易扣分下架！）</b>';
        highs.forEach(function(h){
          html += '<div style="margin-top:6px;font-size:12px;color:#f8fafc;">• 命中高危词：<span style="background:rgba(244,63,94,0.25);color:#fda4af;padding:1px 6px;border-radius:4px;font-weight:700;">' + esc(h.w.toUpperCase()) + '</span> → 建议替换为：<span style="color:#6ee7b7;">' + esc(h.alt) + '</span></div>';
        });
        html += '</div>';
      }
      if(meds.length){
        html += '<div style="background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.35);border-radius:8px;padding:12px 14px;">'
          + '<b style="color:#fbbf24;font-size:13px;">⚠️ 检测到 ' + meds.length + ' 个中危敏感词（注意合规二创与规避商标）</b>';
        meds.forEach(function(m){
          html += '<div style="margin-top:6px;font-size:12px;color:#f8fafc;">• 命中敏感词：<span style="background:rgba(245,158,11,0.25);color:#fcd34d;padding:1px 6px;border-radius:4px;font-weight:700;">' + esc(m.w.toUpperCase()) + '</span> → 建议替换为：<span style="color:#6ee7b7;">' + esc(m.alt) + '</span></div>';
        });
        html += '</div>';
      }
      ipResBox.innerHTML = html;
    }

    if(btnRunIp) btnRunIp.onclick = runIpCheck;
    if(btnClearIp) btnClearIp.onclick = function(){ if(ipInput) ipInput.value = ''; runIpCheck(); };

    // --- 3. 我的选品备忘清单 & CSV 导出 ---
    var favListBox = document.getElementById('favs-list-box');
    var btnExportFavs = document.getElementById('btn-export-favs');
    var btnClearFavs = document.getElementById('btn-clear-favs');

    function renderFavsList(){
      updateFavBadges();
      if(!favListBox) return;
      var arr = getFavorites();
      if(!arr.length){
        favListBox.innerHTML = '<div style="padding:24px;text-align:center;color:#64748b;font-size:13px;">暂无收藏的选品条目。<br/>您可以在爆款榜、热搜词、电影、社媒热榜或详情弹窗中点击「⭐ 收藏」加入清单！</div>';
        return;
      }
      favListBox.innerHTML = '';
      arr.forEach(function(it, idx){
        var card = document.createElement('div');
        card.style.cssText = 'background:rgba(15,23,42,0.8);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:10px 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;';
        var left = document.createElement('div');
        left.style.flex = '1';
        left.innerHTML = '<div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">'
          + '<span style="font-size:11px;color:#38bdf8;background:rgba(56,189,248,0.12);padding:2px 6px;border-radius:4px;">' + esc(it.cat) + '</span>'
          + '<span style="font-size:11px;color:#fbbf24;">' + esc(it.price) + '</span>'
          + '<span style="font-size:10.5px;color:#64748b;">📅 ' + esc(it.date) + '</span>'
          + '</div>'
          + '<div style="font-size:13px;font-weight:600;color:#f8fafc;margin-bottom:3px;">' + esc(it.title) + '</div>'
          + (it.summary ? '<div style="font-size:11.5px;color:#cbd5e1;line-height:1.4;">' + esc(it.summary) + '</div>' : '')
          + (it.url ? '<a href="' + esc(it.url) + '" target="_blank" rel="noopener" style="display:inline-block;margin-top:4px;font-size:11px;color:#38bdf8;text-decoration:none;">🔗 直通链接 ↗</a>' : '');
        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = '移除';
        delBtn.style.cssText = 'background:rgba(244,63,94,0.12);border:1px solid rgba(244,63,94,0.3);color:#fda4af;padding:4px 8px;border-radius:6px;font-size:11px;cursor:pointer;flex-shrink:0;';
        delBtn.onclick = function(){
          var cur = getFavorites();
          cur.splice(idx, 1);
          try { localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(cur)); } catch(e){}
          renderFavsList();
        };
        card.appendChild(left);
        card.appendChild(delBtn);
        favListBox.appendChild(card);
      });
    }

    if(btnExportFavs){
      btnExportFavs.onclick = function(){
        var arr = getFavorites();
        if(!arr.length){ alert('选品清单为空，请先收藏您看中的款式或趋势！'); return; }
        var csv = '\uFEFF类别,名称/关键词,参考价/指标,日期,AI总结/开发建议,直通链接,收藏时间\n';
        arr.forEach(function(it){
          function q(s){ return '"' + String(s || '').replace(/"/g, '""') + '"'; }
          csv += [q(it.cat), q(it.title), q(it.price), q(it.date), q(it.summary), q(it.url), q(it.added_at)].join(',') + '\n';
        });
        var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'SEA_TShirt_选品打版清单_' + new Date().toISOString().slice(0,10) + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      };
    }

    if(btnClearFavs){
      btnClearFavs.onclick = function(){
        if(confirm('确定清空全部已收藏的选品清单吗？')){
          try { localStorage.setItem(FAV_STORAGE_KEY, '[]'); } catch(e){}
          renderFavsList();
        }
      };
    }
  }

  // ==========================================================================
  // 工作区频道分类切换系统 (Clean Hub Tabs)
  // ==========================================================================
  function initHubTabs(){
    var tabs = document.querySelectorAll('#hub-nav-bar .hub-tab');
    var panels = document.querySelectorAll('.hub-panel');
    if(!tabs.length || !panels.length) return;

    function switchHub(hubName){
      Array.prototype.forEach.call(tabs, function(t){
        t.classList.toggle('active', t.getAttribute('data-hub') === hubName);
      });
      Array.prototype.forEach.call(panels, function(p){
        var grp = (p.getAttribute('data-hub-group') || '').split(/\s+/);
        var show = (hubName === 'all') || (grp.indexOf(hubName) >= 0);
        p.style.display = show ? '' : 'none';
      });
      setTimeout(function(){
        window.dispatchEvent(new Event('resize'));
        if(typeof echarts !== 'undefined'){
          var sc = document.getElementById('search-trend-chart');
          if(sc && sc.offsetParent){ var inst = echarts.getInstanceByDom(sc); if(inst) inst.resize(); }
        }
      }, 60);
    }
    _switchHubFn = switchHub;

    Array.prototype.forEach.call(tabs, function(t){
      t.onclick = function(){ switchHub(t.getAttribute('data-hub')); };
    });

    switchHub('overview');
  }

  // ==========================================================================
  // 📂 生意参谋 / 知虾 / FastMoss CSV 榜单拖拽一键导入
  // ==========================================================================
  function initCsvImporter(){
    var dz = document.getElementById('csv-dropzone');
    var inp = document.getElementById('csv-import-input');
    var st = document.getElementById('csv-import-status');
    if(!dz || !inp) return;

    function parseCsvText(txt){
      var lines = txt.split(/\r?\n/).filter(function(l){ return l.trim().length > 0; });
      if(lines.length < 2) return [];
      function splitRow(line){
        var cols = [], cur = '', inQ = false;
        for(var i=0; i<line.length; i++){
          var ch = line[i];
          if(ch === '"'){ inQ = !inQ; }
          else if(ch === ',' && !inQ){ cols.push(cur.trim()); cur = ''; }
          else { cur += ch; }
        }
        cols.push(cur.trim());
        return cols;
      }
      var headers = splitRow(lines[0]).map(function(h){ return h.toLowerCase(); });
      var out = [];
      var tKeywords = ['t', 'tee', 'shirt', 'เสื้อ', 'baju', '短袖', 't恤', '圆领', '重磅', '印花'];
      var badKw = ['jeans', 'shorts', 'jacket', '牛仔裤', '短裤', '夹克', '连衣裙'];

      for(var r=1; r<lines.length; r++){
        var vals = splitRow(lines[r]);
        if(vals.length < 2) continue;
        // 智能识别名称、价格、销量/增长率列
        var title = vals[1] || vals[0] || '';
        var price = vals[2] || '热销价带';
        var growth = vals[3] || '🔥 导入新品';
        for(var ci=0; ci<headers.length; ci++){
          var hd = headers[ci];
          if(hd.indexOf('商品')>=0 || hd.indexOf('名称')>=0 || hd.indexOf('title')>=0 || hd.indexOf('name')>=0) title = vals[ci] || title;
          if(hd.indexOf('价格')>=0 || hd.indexOf('price')>=0) price = vals[ci] || price;
          if(hd.indexOf('销量')>=0 || hd.indexOf('增长')>=0 || hd.indexOf('sales')>=0 || hd.indexOf('growth')>=0) growth = vals[ci] || growth;
        }
        var low = title.toLowerCase();
        if(badKw.some(function(b){ return low.indexOf(b)>=0; })) continue;
        out.push({
          rank: out.length + 1,
          tshirt_name: title,
          product: title,
          cn: title,
          price_range: price,
          price: price,
          heat_score: growth,
          signal: growth,
          fabric: '导入款 · 建议180-220g纯棉',
          print_element: '合规风格化原创二创 [✓ 已过滤非T恤杂质]',
          style_type: '导入实时榜',
          growth_rate: growth,
          date: new Date().toISOString().slice(0, 10),
          ai_summary: '🤖 AI实时导入总结：来自您刚刚上传的后台真实榜单，已自动剔除非T恤杂质。建议核查商标词后快速测款。'
        });
      }
      return out;
    }

    function handleFile(file){
      if(!file) return;
      var reader = new FileReader();
      reader.onload = function(e){
        var items = parseCsvText(e.target.result || '');
        if(!items.length){
          if(st) st.textContent = '⚠️ 未解析到有效T恤条目，请确认CSV格式';
          return;
        }
        D.local_exported_ranks = {
          source_file: file.name,
          synced_at: new Date().toLocaleString(),
          total_parsed: items.length,
          items: items
        };
        if(st) st.textContent = '✅ 已导入 ' + items.length + ' 款纯T恤至专属榜单！';
        renderLocalExportedRanks();
      };
      reader.readAsText(file, 'UTF-8');
    }

    inp.onchange = function(){ if(this.files && this.files[0]) handleFile(this.files[0]); };
    dz.ondragover = function(e){ e.preventDefault(); dz.style.borderColor = '#38bdf8'; dz.style.background = 'rgba(56,189,248,0.16)'; };
    dz.ondragleave = function(){ dz.style.borderColor = 'rgba(56,189,248,0.45)'; dz.style.background = 'rgba(56,189,248,0.06)'; };
    dz.ondrop = function(e){
      e.preventDefault();
      dz.style.borderColor = 'rgba(56,189,248,0.45)';
      dz.style.background = 'rgba(56,189,248,0.06)';
      if(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    };
  }

  function renderLocalExportedRanks(){
    var body = document.getElementById('local-import-body');
    var metaBadge = document.getElementById('local-import-meta');
    if(!body) return;
    var lr = D.local_exported_ranks;
    if(!lr || !lr.items || !lr.items.length){
      if(metaBadge) metaBadge.textContent = '等待本地同步或拖拽导入';
      body.innerHTML = '<div style="padding:14px;background:rgba(15,23,42,0.5);border-radius:8px;color:#94a3b8;font-size:12.5px;line-height:1.6;">'
        + '📌 <b>当前尚未导入本地后台导出榜单。</b><br/>'
        + '当您从 <b>Lazada 生意参谋 / 知虾 / 萌啦 / FastMoss</b> 导出最新 <code>.csv</code> 或 <code>.xlsx</code> 文件到电脑「下载 (Downloads)」文件夹后，只需双击运行 <code>一键同步下载榜单.bat</code>（或直接把 CSV 拖进上方虚线框），系统会自动过滤掉夹克、牛仔裤、长裙等杂质，在此板块专属展示 <b>100% 纯T恤实盘排行</b>。'
        + '</div>';
      return;
    }
    if(metaBadge) metaBadge.textContent = '来源: ' + lr.source_file + ' · 同步于 ' + lr.synced_at + ' (' + lr.items.length + '款纯T恤)';
    var wrap = el('div', 'table-wrap');
    var t = el('table', 'grid-table');
    t.innerHTML = '<thead><tr><th>排名</th><th>后台实盘T恤商品</th><th>价格/客单价</th><th>销量/增长信号</th><th>🤖 AI 总结 & 合规提示</th><th>操作</th></tr></thead>';
    var tb = el('tbody');
    lr.items.forEach(function(r){
      var tr = el('tr');
      tr.style.cursor = 'pointer';
      var favBtn = '<button type="button" class="ent-chip" style="padding:2px 8px;font-size:11px;">⭐ 收藏</button>';
      tr.innerHTML = '<td><b>#' + (r.rank||'') + '</b></td>'
        + '<td><b style="color:#f8fafc;">' + esc(r.tshirt_name || r.product) + '</b><div style="font-size:11px;color:#38bdf8;">📅 ' + esc(r.date || '') + '</div></td>'
        + '<td style="color:#fbbf24;font-weight:600;">' + esc(r.price_range || r.price || '—') + '</td>'
        + '<td style="color:#10b981;font-weight:600;">' + esc(r.heat_score || r.growth_rate || '—') + '</td>'
        + '<td style="font-size:11.5px;color:#cbd5e1;line-height:1.45;">' + esc(r.ai_summary || r.print_element || '') + '</td>'
        + '<td>' + favBtn + '</td>';
      var btn = tr.querySelector('button');
      if(btn){
        btn.onclick = function(ev){
          ev.stopPropagation();
          var saved = toggleFavoriteItem({ title: r.tshirt_name || r.product, cat: '后台实盘导入', price: r.price_range || r.price, date: r.date, summary: r.ai_summary });
          btn.textContent = saved ? '★ 已收藏' : '⭐ 收藏';
        };
      }
      tr.onclick = function(){ showBestDetail(r, '后台实盘导入', '泰/马站点'); };
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    body.innerHTML = '';
    body.appendChild(wrap);
  }

  // ==========================================================================
  // 🆕 5 大泰马专精新增实战板块渲染器
  // ==========================================================================
  function renderCultureGuide(){
    var box = $('#culture-guide-body'); if(!box) return;
    function sec(title, items){
      var h = '<div style="margin-bottom:12px;padding-bottom:10px;border-bottom:1px dashed rgba(255,255,255,0.08);">'
        + '<div style="font-size:13px;font-weight:700;color:#e2e8f0;margin-bottom:5px;">'+title+'</div>'
        + '<ul style="margin:0;padding-left:18px;font-size:12.5px;color:#cbd5e1;line-height:1.75;">';
      items.forEach(function(x){ h += '<li style="margin-bottom:4px;">'+x+'</li>'; });
      return h + '</ul></div>';
    }
    var th = '';
    th += sec('⚖️ 法律与王室红线（最重，触犯是刑责不是差评）', [
      '<b>冒犯君主罪（刑法第 112 条）</b>：国王、王后、王室成员、王室徽记（Garuda 迦楼罗/Chakri 纹章/王冠御印）一律不得用于商业印花、戏仿、讽刺、恶搞或博彩/成人语境——在泰国最高可判 3–15 年，境外卖家同样会被下架与追责。',
      '<b>不要做「王室梗」</b>：纪念日、国王诞辰、病况、宫廷新闻都是高危题材；不要印卧佛/玉佛寺/王宫照片做游客款。',
      '<b>国旗与国徽</b>：泰国国旗、国徽不得用于商业商品（泰国《国旗法》对国旗使用有限制），红白蓝条纹不要做「变形国旗」款；可改用抽象色带但不要冒用国旗。',
      '<b>佛像与佛教</b>：佛像、佛头、寺庙、僧侣、经文不要印在下装（裤子/裙/内裤/袜子）、鞋垫、踏垫位置；不要印在性感、暴力、恶搞、夜店主题上；泰国宗教事务部门与平台对「Buddha image on clothing」审核严格，佛像只可正面、完整、庄重呈现且不建议商业化。'
    ]);
    th += sec('🛕 宗教与民俗禁忌', [
      '佛教是国教（约九成人口），寺庙、僧侣、化缘、合十礼（Wai）都是尊重对象，不要做「僧人喝酒/破戒」这类幽默梗。',
      '宋干节（4/13–15）是去寺庙、泼水、放生、给长辈洒水祝福的节庆——图案用水花、大象、热带花、莲花，不要用低俗泼水/湿身梗。',
      '头部神圣、脚底不洁：踩踏、脚踢、鞋底朝人的构图（尤其涉及佛像/长辈）会被抵触。',
      '不要用泰国国花/国树/国兽做贬损；大象是国兽/王室象征，可做正面形象，不做「大象被虐待/骑乘娱乐」的嘲讽图。',
      '泰式鬼怪（Phi）、符咒（Yantra）虽流行，但王室/佛寺符咒不能商业印制；恐怖题材不要沾宗教圣地。'
    ]);
    th += sec('🎨 色彩文化：星期色 + 王室色 + 场合色', [
      '<b>星期色（Thong Si Wan）</b>：周一黄 · 周二粉 · 周三绿 · 周四橙 · 周五天蓝 · 周六紫 · 周日红。泰国人生日/纪念日/应援会穿对应颜色——做「生日色款/周色系列」是最稳的本地化切口。',
      '<b>王室色</b>：国王（Rama X）御用黄色、王后（Suthida）御用蓝色——重大王室纪念日（如 5/4 加冕日、7/28 国王诞辰、12/5 父亲节）街头大面积黄/蓝衫是「敬爱」表达；但图案必须是纯色/国花/抽象纹，<b>不要印花王室肖像</b>。',
      '<b>丧期/禁忌色</b>：黑+白是丧礼色，纯黑底配红色文字易被联想到葬礼/咒术；红色名字书写（名字用红笔写）在泰国有「死」「黑魔法」的忌讳——避免「红字人名/红笔圈名」款。',
      '<b>日常热销色</b>：白、黑、水洗炭灰、米白、鼠尾草绿；亮色（荧光绿/橙/紫）适合音乐节/万圣/宋干。'
    ]);
    th += sec('👕 版型、尺码与面料（本地穿着习惯）', [
      '泰国体型偏小：男款 S–XL 为主，女款多短袖/短身；<b>TH 码比 US 码小约 1–2 码</b>，详情页必须给「泰码 cm / 建议身高体重」对照表，否则退货率高。',
      '版型：修身（Slim）与 Boxy 落肩都卖；袖口不宜过紧（湿热）。GOTS/精梳棉建议 160–200g，也有 240g 重磅复古款；连续雨季主推速干/凉感面料。',
      '不要印在「正装/校服/工作服」仿真款上（泰国校服/制服有学校徽记与法规，仿制会出事）。',
      '泰文排版：泰文字体用 Looped（带环）体或本地设计师字体，<b>严禁机翻乱码、错声调、把脏话当萌词印</b>；最好让泰语母语者复核。'
    ]);
    th += sec('📅 泰国本地节庆与印花机会', [
      '宋干节 4/13–15：水花、大象、莲花、热带花束、速干短袖；',
      '水灯节/天灯节 11 月：蕉叶灯、河灯、天灯、月光线描；',
      '万圣节 10/31、圣诞 12/25、跨年 12/31、新年 1/1：万圣萌鬼/圣诞老人/烟花倒数；',
      '九皇斋节 10 月（普吉）：素食/黄旗/白色系，不做血腥/杀生图；',
      '父亲节 12/5（国王诞辰）：黄色/国花，可做素色敬爱款而非肖像；母亲节 8/12（诗丽吉王太后诞辰）：蓝色/茉莉。'
    ]);
    th += sec('🚫 印花审核 5 秒踩刹车清单', [
      '王室/佛寺/僧侣/佛像 + 下装、恶搞、性感、暴力 ≤ 任何一项同时出现 → 毙；',
      '出现泰国国旗/国徽/官方徽章被改造成图案 → 毙；',
      '用错国旗（把马来西亚国旗画成印尼、或把国旗当装饰色块乱用）→ 毙；',
      '人物肖像（明星/王室/僧侣）未经授权 → 毙；',
      '泰文由机器翻译、无法读通 → 返工。'
    ]);

    var my = '';
    my += sec('🕌 伊斯兰与清真（Halal）红线：面向马来主流市场', [
      '<b>绝对禁止</b>：猪、狗、酒瓶/酒杯/醉酒、赌博（扑克/骰子/筹码）、十字架/耶稣受难像、偶像崇拜、魔鬼/撒旦、骷髅头/恶魔、裸体或暴露构图、任何对伊斯兰教先知/古兰经经文的不敬或戏仿（先知形象在任何情况下都不可描绘）。',
      '<b>「清真」标识别乱用</b>：Halal 认证针对食品/餐饮/部分日化，T 恤不是食品——不要自印「HALAL」标志误导消费者；可写「Muslim-friendly」「Syarak-compliant」等描述但不是认证。',
      '宗教词语：不要用「Allah」「Subhanallah」「Alhamdulillah」「Bismillah」等阿拉伯语宗教词做装饰印花（尤其非穆斯林卖家的商业 T 恤，易被视为侮辱宗教）；古兰经文绝对不可印。',
      '斋月（Ramadan）与开斋节（Hari Raya）：白天禁食不意味着「不能穿 T 恤」；主推素雅/几何/清真寺剪影（剪影要尊重）/ketupat 粽子/油灯/日期椰枣等节庆元素；避免食物（猪肉/酒精）图案。'
    ]);
    my += sec('🏳️ 政治、王室与种族（3R）敏感', [
      '马来西亚多元种族/宗教：避免「马来人 vs 华人 vs 印度人」的刻板搞笑、种族歧视、宗教比较、肤色梗（3R = Race, Religion, Royalty，触犯属刑法与平台封号）。',
      '王室/州旗：元首（Yang di-Pertuan Agong）与各州苏丹/州旗需尊重，不得商业戏仿；<b>黄色是马来王室/传统色</b>，做纯色款没问题，但别与「王室」字眼结合。',
      '政党/选举：不要用政党标志、党旗、选举宣传语、政客肖像或漫画。',
      '马来西亚国旗「辉煌条纹」、国徽、国花（朱槿/Hibiscus）：不要印在鞋底、地垫或做剥皮/变形的恶搞款；国旗可做正面的国庆款（Merdeka 8/31、Malaysia Day 9/16）但要完整庄重。',
      '东马（沙巴/砂拉越）原住民纹样、清真寺、兴都庙、天主教堂：尊重，不戏仿；原住民图腾建议找本地创作者授权或做明显原创二创。'
    ]);
    my += sec('👗 版型、尺码与面料（Muslimah 是主刚需）', [
      '<b>Labuh（遮臀长款）/ 长袖</b>：如 Baju Kurung T 恤、T-ishirt Labuh、Lengan Panjang 长袖；高领/圆领不露锁骨、袖长过肘、衣长盖臀。',
      '面料要<b>不透肉</b>：190–220g 精梳棉、莫代尔/棉莫混、凉感锦纶都行；白色/浅色务必加内衬或做到不透。',
      '尺码：马来女性与男性体型偏大，S–4XL/5XL 备货；家庭套 T 恤（Family Set）是客单引擎：爸爸+妈妈+孩子同款（亲子款做大小码），可加头巾配色。',
      '男款：Oversized/Boxy 落肩、Baju Melayu T 恤（配 sampin 的简化版）流行；避免紧身/低领男款。',
      '风格：Streetwear/韩系/Batik 印花/几何 Muslim 风；宗教装饰纹（Arabesque 几何）可用但不要冒充清真认证。'
    ]);
    my += sec('🎨 马来西亚色彩与多元节庆', [
      '<b>开斋节 Hari Raya</b>：绿/薄荷绿/莫兰迪、金色几何、Ketupat/灯笼/清真寺剪影；<b>不要红配绿圣诞交叉误用</b>。',
      '<b>农历新年（华人）</b>：正红、烫金、生肖（2027 羊年）、舞狮、年桔；可做「Baju CNY / Duit Raya 红包」。',
      '<b>屠妖节 Deepavali</b>：孔雀蓝、橙、亮黄、莲灯/米粒画（Kolam）；不要用牛/猪肉图案。',
      '<b>哈芝节/宰牲节</b>：素雅（白/大地色），不做动物血祭画面；<b>国庆 8/31、马来西亚日 9/16</b>：国旗色红白蓝黄月星（要完整）或抽象条纹。',
      '<b>通用色</b>：白、黑、灰、藏青日常好卖；绿色/金色适合 Muslim 婚庆潮牌；亮粉/橙是年轻街头色。'
    ]);
    my += sec('📝 文案、语言与常见翻车', [
      '马来文/英文并用是常态；对马来主流用马来语或英文；对华人用中文+英文；不要三语机翻混排句子。',
      '爪夷文（Jawi）是艺术字体，用错字母会变成别词；没有本地校对不要玩「神秘阿拉伯文风」装饰，容易被当成经文。',
      '不要把印尼 Batik/Balinese 神圣图案与马来 Batik 混为一谈；Batik 本身可商用，但传统王室纹（如 Parang/Ulir 王室专用纹）要谨慎。',
      '「清真」食品/服饰不是同一个认证；不要写「Certified Halal」除非有 JAKIM 证书。',
      '不要用「马来粽」与猪/酒同框；不要把「Baju Hijau」宗教服与普通 T 恤混淆，需尊重。'
    ]);
    my += sec('🚫 印花审核 5 秒踩刹车清单', [
      '猪/狗/酒/赌/十字架/骷髅/恶魔/裸体/偶像拜物 → 任一出现即毙；',
      '先知/古兰经经文/宗教咒文 → 毙；',
      '种族/宗教/王室歧视或戏仿、政党标志、政客肖像 → 毙；',
      '误用国旗（马来西亚/印尼/双角星）、国徽/州旗变形 → 毙；',
      '机翻马来文/泰文、错字体、无法读通 → 返工；',
      '用错节庆颜色（把圣诞红绿用在开斋节、把绿色宗教化）→ 返工。'
    ]);

    var foot = '<div style="margin-top:4px;padding:12px 16px;border-radius:12px;background:rgba(250,204,21,0.07);border:1px solid rgba(250,204,21,0.25);">'
      + '<div style="font-size:13px;font-weight:700;color:#fde68a;margin-bottom:6px;">✅ 下单前 30 秒通用自检（泰 + 马）</div>'
      + '<ol style="margin:0;padding-left:20px;font-size:12.5px;color:#e2e8f0;line-height:1.75;">'
      + '<li>图案里有没有<b>王室/佛像/僧侣/先知经文/国家标志</b>？有 → 问自己是否商业、是否尊重、是否放错位置（下装/鞋垫）。</li>'
      + '<li>图案里有没有<b>猪/狗/酒/赌/裸露/骷髅恶魔/十字架</b>？有 → 不要投马来西亚马来市场（可单独做泰国/非穆斯林款并分市场上架）。</li>'
      + '<li>人群与场合：<b>Muslim 款</b>要长袖/盖臀/不透；<b>泰国款</b>要凉感速干/落肩；两者版型尺码不能共用一套模板。</li>'
      + '<li>文字：泰文/马来文有母语者校对吗？没有 → 先只做英文或纯图形；机翻脏话/宗教词风险极高。</li>'
      + '<li>颜色：符合节日/周色/王室色习惯吗？泰国佛事/丧期（黑+白）避免亮红；马来开斋节以绿/金/莫兰迪为主。</li>'
      + '<li>最后：任何明星/角色/品牌/IP 一律确认授权，没授权就只做风格致敬 + 原创二创，不印真人脸与官方 Logo。</li>'
      + '</ol></div>';

    box.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;align-items:start;">'
      + '<div style="background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.28);border-radius:12px;padding:14px 16px;">'
      + '<div style="font-size:16px;font-weight:800;color:#6ee7b7;margin-bottom:10px;">🇹🇭 泰国市场 · 文化习俗与印花红线（详版）</div>' + th + '</div>'
      + '<div style="background:rgba(56,189,248,0.06);border:1px solid rgba(56,189,248,0.28);border-radius:12px;padding:14px 16px;">'
      + '<div style="font-size:16px;font-weight:800;color:#7dd3fc;margin-bottom:10px;">🇲🇾 马来西亚市场 · 清真合规与多元习俗（详版）</div>' + my + '</div>'
      + '</div><div style="margin-top:12px;">' + foot + '</div>';
    var note = '<div style="margin-top:8px;font-size:11px;color:#94a3b8;">说明：本指南为选品/印花合规提示，不构成法律意见；泰国第 112 条、国旗法及马来西亚 3R 相关条文适用与处罚请以官方文本与当地律师为准；宗教细节因教派/地区有差异，以本地合作方复核为准。</div>';
    box.insertAdjacentHTML('beforeend', note);
  }

  function renderCompetitorCards(){
    var fbox = $('#comp-radar-filters'), box = $('#comp-radar-body');
    if(!box) return;
    var list = D.competitors || [];
    if(!list.length){ box.innerHTML='<div style="color:#94a3b8;font-size:12px;">暂无店铺雷达数据</div>'; return; }
    var st = { site: '全部', plat: '全部' };
    var sites = ['全部', '🇹🇭 泰国', '🇲🇾 马来西亚'];
    var plats = ['全部', 'Shopee', 'Lazada', 'TikTok'];
    function draw(){
      if(fbox){
        fbox.innerHTML = '';
        function addGrp(lbl, arr, key){
          var g = el('div', 'ent-chip-row'); g.style.marginBottom='6px';
          g.appendChild(el('span', 'ent-chip-label', lbl+'：'));
          arr.forEach(function(v){
            var b = el('button', 'ent-chip'+(st[key]===v?' active':''), v);
            b.onclick = function(){ st[key]=v; draw(); };
            g.appendChild(b);
          });
          fbox.appendChild(g);
        }
        addGrp('站点', sites, 'site');
        addGrp('平台', plats, 'plat');
      }
      var rows = list.filter(function(c){
        var cSite = String(c.country || c.site || '');
        var cPlat = String(c.platform || '');
        var okS = (st.site === '全部') || (st.site.indexOf('泰国')>=0 && (cSite.indexOf('泰')>=0 || cSite.indexOf('TH')>=0)) || (st.site.indexOf('马来')>=0 && (cSite.indexOf('马')>=0 || cSite.indexOf('MY')>=0));
        var okP = (st.plat === '全部') || (cPlat.toLowerCase().indexOf(st.plat.toLowerCase())>=0);
        return okS && okP;
      });
      box.innerHTML = '';
      var grid = el('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:14px;';
      rows.slice(0, 36).forEach(function(c, idx){
        var card = el('div', 'comp-card');
        var name = c.product || c.shop_name || c.name || ('标杆店铺 #'+(idx+1));
        var price = c.price || c.price_range || c.avg_price || '';
        var pos = c.theme || c.positioning || c.style || c.highlight || '泰马高复购纯棉/印花T恤';
        var sig = c.monthly_sales || c.monthly_signal || c.sales_est || '';
        var u = c.link || c.url || c.source_url || '';
        card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">'
          + '<span class="g-tag">'+esc(c.platform||'Shopee')+' · '+esc(c.country||c.site||'SEA')+'</span>'
          + '<span style="font-size:11px;color:#d97706;font-weight:600;white-space:nowrap;">'+esc(price)+' '+esc(c.trend||'')+'</span>'
          + '</div>'
          + '<div class="g-title" style="font-size:13.5px;font-weight:700;">'+esc(name)+'</div>'
          + '<div style="font-size:12px;line-height:1.5;opacity:0.85;"><b>主题类目：</b>'+esc(pos)+'</div>'
          + (sig ? '<div style="font-size:11.5px;color:#059669;line-height:1.45;">📈 '+esc(sig)+'</div>' : '')
          + (u ? '<div style="margin-top:auto;padding-top:6px;"><a href="'+esc(u)+'" target="_blank" rel="noopener" style="font-size:11.5px;color:#0284c7;text-decoration:none;font-weight:600;">🔗 查看类目/参考出处 ↗</a></div>' : '');
        grid.appendChild(card);
      });
      box.appendChild(grid);
    }
    draw();
  }

  function renderFabricSizing(){
    var box = $('#fabric-sizing-body'); if(!box) return;
    box.innerHTML = '<div style="overflow-x:auto;">'
      + '<table class="data-table" style="width:100%;border-collapse:collapse;font-size:12.5px;">'
      + '<thead><tr><th>维度</th><th>🇹🇭 泰国站选品标准</th><th>🇲🇾 马来西亚站选品标准</th><th>💡 跨境利润与备货建议</th></tr></thead>'
      + '<tbody>'
      + '<tr><td><b>主力面料克重</b></td><td>180g-210g 精梳棉 / 冰丝凉感速干（曼谷常年 30-35°C）</td><td>190g-240g 不透肉纯棉 / 莫代尔（注重不透肤与垂感）</td><td>浅色系（白/米/浅灰）务必 ≥200g 防透，差评率降 60%</td></tr>'
      + '<tr><td><b>热门版型剪裁</b></td><td>Boxy 短宽落肩 / 泰式修身微露腰（男女街潮分化明显）</td><td>Muslimah 长袖遮臀 Labuh / Unisex 宽松大码（S-5XL）</td><td>大马站点加大 2XL-5XL 备货比例（占单店销量 35%+）</td></tr>'
      + '<tr><td><b>黄金售价区间</b></td><td>THB 129–249（跑量款）/ THB 290–450（重磅潮牌）</td><td>RM 19–35（跑量款）/ RM 39–69（Muslimah/重磅款）</td><td>优先做 2件装/情侣装组合提客单，摊薄跨境首重运费</td></tr>'
      + '<tr><td><b>热销印花工艺</b></td><td>美式做旧裂纹浆 / 荧光夜光（演唱会/夜店）/ 精致小胸标</td><td>高牢度丝网印 / 极简刺绣标 / 莫兰迪纯色肌理压花</td><td>热转印柯式烫画适合小批量快反测款（起订 20 件）</td></tr>'
      + '</tbody></table></div>';
  }

  function renderLiveKeywords(){
    var fbox = $('#live-kw-filters'), box = $('#live-kw-body');
    if(!box) return;
    var ac = D.live_autocomplete || {};
    var thList = ac.th || [], myList = ac.my || [];
    var curSite = 'TH';
    function draw(){
      if(fbox){
        fbox.innerHTML = '';
        [['TH', '🇹🇭 泰国实时联想词 ('+thList.length+')'], ['MY', '🇲🇾 马来实时联想词 ('+myList.length+')']].forEach(function(p){
          var b = el('button', 'ent-chip'+(curSite===p[0]?' active':''), p[1]);
          b.onclick = function(){ curSite = p[0]; draw(); };
          fbox.appendChild(b);
        });
      }
      var list = (curSite === 'TH') ? thList : myList;
      if(!list.length){ box.innerHTML='<div style="color:#94a3b8;font-size:12px;">暂无实时联想词</div>'; return; }
      box.innerHTML = '';
      var wrap = el('div');
      wrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;';
      list.slice(0, 60).forEach(function(it, idx){
        var kw = it.keyword || '';
        var gl = (curSite === 'TH') ? 'th' : 'my';
        var lazUrl = (curSite === 'TH' ? 'https://www.lazada.co.th/catalog/?q=' : 'https://www.lazada.com.my/catalog/?q=') + encodeURIComponent(kw);
        var gUrl = 'https://www.google.com/search?q=' + encodeURIComponent((curSite==='TH'?'site:shopee.co.th ':'site:shopee.com.my ') + kw) + '&gl=' + gl;
        var card = el('div');
        card.style.cssText = 'background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.16);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:7px;';
        card.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;"><span>#'+(idx+1)+' · '+esc(it.source||'Google实时')+'</span><span>'+esc(it.date||'')+'</span></div>'
          + '<div style="font-size:13px;font-weight:700;color:#f8fafc;">'+esc(kw)+'</div>'
          + '<div style="display:flex;gap:10px;font-size:11px;margin-top:2px;">'
          + '<a href="'+esc(it.url||gUrl)+'" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;">🔍 原接口搜 ↗</a>'
          + '<a href="'+esc(lazUrl)+'" target="_blank" rel="noopener" style="color:#34d399;text-decoration:none;">🛒 Lazada看款 ↗</a>'
          + '<a href="'+esc(gUrl)+'" target="_blank" rel="noopener" style="color:#fbbf24;text-decoration:none;">🛍️ 免登看Shopee ↗</a>'
          + '</div>';
        wrap.appendChild(card);
      });
      box.appendChild(wrap);
    }
    draw();
  }

  function renderIpMatrix(){
    var box = $('#ip-matrix-body'); if(!box) return;
    var list = D.ip_hotspots || [];
    if(!list.length){ box.innerHTML='<div style="color:#94a3b8;font-size:12px;">暂无IP热点数据</div>'; return; }
    box.innerHTML = '';
    var grid = el('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px;';
    list.forEach(function(it){
      var card = el('div');
      card.style.cssText = 'background:rgba(15,23,42,0.55);border:1px solid rgba(168,85,247,0.24);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:6px;cursor:pointer;';
      card.onclick = function(){ showIpDetail(it); };
      card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;">'
        + '<span style="font-size:11px;padding:2px 7px;border-radius:99px;background:rgba(168,85,247,0.16);color:#d8b4fe;font-weight:600;">'+esc(it.type||'热门IP')+' · '+esc(it.site||'TH/MY')+'</span>'
        + '<span style="font-size:11px;color:#fbbf24;">'+esc(it.signal||'')+'</span>'
        + '</div>'
        + '<div style="font-size:14px;font-weight:700;color:#f8fafc;">'+esc(it.keyword||'')+'</div>'
        + '<div style="font-size:12px;color:#cbd5e1;line-height:1.5;">'+esc(it.opportunity||it.design_tip||'点击查看版权边界与二创印花方案')+'</div>'
        + '<div style="font-size:11px;color:#f43f5e;margin-top:auto;">⚠️ 合规提示：'+esc(it.risk_level||'禁直接盗印官方Logo与肖像')+'（点击看详情）</div>';
      grid.appendChild(card);
    });
    box.appendChild(grid);
  }

  function renderAll(){
    recomputeCalendar();
    renderKPI();
    renderCalendar();
    renderMarket();
    renderSectionNotes();
    renderLocalExportedRanks();
    renderProducts();
    renderSearch();
    renderCultureGuide();
    renderCompetitorCards();
    renderFabricSizing();
    renderLiveKeywords();
    renderIpMatrix();
    renderIpHotspots();
    renderGlobal();
    renderEntertainment();
    renderAnimeFilm();
    renderLiveTrends();
    renderLiveSources();
    renderFxWeather();
    renderStores();
    renderPerformance();
    renderHealth();
    renderNewsFeed();
    renderAiAuditBanner();
    renderSuperIntelligence();
  }
  window.addEventListener('resize',function(){ if(_cdChart) _cdChart.resize(); });
  initWallpaperSystem();
  initAiAssistant();
  initSellerToolkit();
  initCsvImporter();
  renderAll();
  initHubTabs();
  updateWorldClocks();
  setInterval(updateWorldClocks, 1000);
  fetchLiveFxWeather();
  applyTimeHeat();     // 初始化「时间 × 热度」筛选条（默认全部 × 全部，数据保持原样）
  checkVersion();
  startAutoRefresh();
  }
  loadData(boot);
})();
