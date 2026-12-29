/* ===== 倪海厦 · 经方中医 —— 核心框架 ===== */
(function () {
  'use strict';
  var NHX = window.NHX = window.NHX || {};
  NHX.D = NHX.D || {};
  NHX.pages = NHX.pages || {};

  var FILES = {
    stats: 'stats.js', formulas: 'formulas.js', herbs: 'herbs.js', acupoints: 'acupoints.js',
    acupuncture: 'acupuncture.js', misc: 'misc.js', cases: 'cases.js', yian: 'yian.js',
    distilled: 'distilled.js', critical: 'critical.js',
    c_shanghan: 'classics_shanghan.js', c_jingui: 'classics_jingui.js', c_neijing: 'classics_neijing.js',
    c_bencao: 'classics_bencao.js', c_zhenjiu: 'classics_zhenjiu.js', c_guji: 'classics_guji.js',
    m_shanghan: 'mod_shanghan.js', m_jingui: 'mod_jingui.js', m_neijing: 'mod_neijing.js',
    m_zhenjiu: 'mod_zhenjiu.js', m_talks: 'mod_talks.js',
    fenshui: 'fenshui.js', fpat: 'fpat.js', oral: 'oral.js'
  };
  NHX.FILES = FILES;

  /* ---------------- 基础工具 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function icon(name, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + '><use href="#i-' + name + '"/></svg>'; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function debounce(fn, ms) {
    var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms || 180); };
  }
  function toast(msg) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 2000);
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast('已复制'); }, function () { fallbackCopy(t); });
    } else fallbackCopy(t);
  }
  function fallbackCopy(t) {
    var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制'); } catch (e) { toast('复制失败'); }
    document.body.removeChild(ta);
  }
  NHX.$ = $; NHX.$$ = $$; NHX.esc = esc; NHX.icon = icon; NHX.fmt = fmt; NHX.debounce = debounce; NHX.toast = toast; NHX.copy = copyText;

  /* ---------------- 数据按需加载 ---------------- */
  var loaded = {};
  NHX.load = function () {
    var names = Array.prototype.slice.call(arguments);
    return Promise.all(names.map(function (n) {
      if (loaded[n]) return loaded[n];
      loaded[n] = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = 'data/' + (FILES[n] || n);
        s.async = true;
        s.onload = function () { res(NHX.D[n]); };
        s.onerror = function () { delete loaded[n]; rej(new Error('数据文件加载失败：' + (FILES[n] || n))); };
        document.head.appendChild(s);
      });
      return loaded[n];
    }));
  };
  NHX.loaded = function (n) { return !!loaded[n]; };
  NHX.FILES = FILES;

  /* ---------------- Markdown 渲染（自研轻量版） ---------------- */
  var CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;
  function joinLines(arr) {
    var out = arr[0];
    for (var k = 1; k < arr.length; k++) {
      var a = out.slice(-1), b = arr[k].charAt(0);
      out += (CJK.test(a) || CJK.test(b)) ? arr[k] : (' ' + arr[k]);
    }
    return out;
  }
  function inline(s) {
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(([^)]*)\)/g, function (m, a) { return '<span class="imgmiss">［图片］' + (a ? esc(a) : '') + '</span>'; });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      if (/^https?:/i.test(u)) return '<a href="' + u + '" target="_blank" rel="noopener">' + t + '</a>';
      return '<span class="reflink" title="' + u + '">' + t + '</span>';
    });
    s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    return s;
  }
  function splitRow(l) {
    var s = l.trim();
    if (s.charAt(0) === '|') s = s.slice(1);
    if (s.charAt(s.length - 1) === '|') s = s.slice(0, -1);
    s = s.replace(/\\\|/g, '\u0001');
    return s.split('|').map(function (c) { return c.replace(/\u0001/g, '|').trim(); });
  }
  function isListLine(l) { return /^\s*([-*+]|\d+[.)])\s+/.test(l); }
  function indentOf(l) { var m = /^(\s*)/.exec(l); return m ? m[1].replace(/\t/g, '  ').length : 0; }
  function isTableStart(lines, i) {
    return /^\s*\|/.test(lines[i]) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1]) && lines[i + 1].indexOf('-') >= 0;
  }
  function isBlockStart(l) {
    return /^\s*```/.test(l) || /^\s*#{1,6}\s+/.test(l) || /^\s*>/.test(l) || isListLine(l) || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l);
  }
  function parseList(lines, start) {
    var baseInd = indentOf(lines[start]);
    var ordered = /^\s*\d+[.)]\s+/.test(lines[start]);
    var html = ordered ? '<ol>' : '<ul>';
    var liOpen = false, idx = start;
    while (idx < lines.length) {
      var l = lines[idx];
      if (!l.trim()) {
        var j = idx + 1;
        while (j < lines.length && !lines[j].trim()) j++;
        if (j < lines.length && isListLine(lines[j]) && indentOf(lines[j]) >= baseInd) { idx = j; continue; }
        break;
      }
      if (!isListLine(l)) break;
      var ind = indentOf(l);
      if (ind < baseInd) break;
      if (ind > baseInd) {
        var sub = parseList(lines, idx);
        html += sub[0]; idx = sub[1]; continue;
      }
      if (liOpen) html += '</li>';
      html += '<li>' + inline(l.replace(/^\s*([-*+]|\d+[.)])\s+/, ''));
      liOpen = true; idx++;
    }
    if (liOpen) html += '</li>';
    html += ordered ? '</ol>' : '</ul>';
    return [html, idx];
  }
  function md2html(src) {
    if (src == null) return '';
    var lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    var out = [], i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (!l.trim()) { i++; continue; }
      if (/^\s*```/.test(l)) {
        i++; var buf = [];
        while (i < lines.length && !/^\s*```/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue;
      }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      var hm = /^\s*(#{1,6})\s+(.+?)\s*#*\s*$/.exec(l);
      if (hm) {
        var lv = Math.min(hm[1].length, 4);
        out.push('<h' + lv + '>' + inline(hm[2]) + '</h' + lv + '>'); i++; continue;
      }
      if (isTableStart(lines, i)) {
        var head = splitRow(l); i += 2; var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
        var th = '<table><thead><tr>' + head.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
        rows.forEach(function (r) {
          th += '<tr>' + r.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
        });
        th += '</tbody></table>'; out.push(th); continue;
      }
      if (/^\s*>/.test(l)) {
        var qb = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) { qb.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
        out.push('<blockquote>' + md2html(qb.join('\n')) + '</blockquote>'); continue;
      }
      if (isListLine(l)) { var r = parseList(lines, i); out.push(r[0]); i = r[1]; continue; }
      var pb = [];
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i]) && !isTableStart(lines, i)) { pb.push(lines[i].trim()); i++; }
      if (pb.length) out.push('<p>' + inline(joinLines(pb)) + '</p>');
      else { out.push('<p>' + inline(l.trim()) + '</p>'); i++; }
    }
    return out.join('\n');
  }
  NHX.md2html = md2html;

  /* ---------------- 主题与设置 ---------------- */
  var SKEY = 'nhx.settings.v1';
  var settings = { theme: '', dense: '', apiUrl: '', apiKey: '', apiModel: '', useApi: false };
  try { var raw = localStorage.getItem(SKEY); if (raw) { var p = JSON.parse(raw); for (var k in p) if (p.hasOwnProperty(k)) settings[k] = p[k]; } } catch (e) {}
  NHX.settings = settings;
  NHX.saveSettings = function () { try { localStorage.setItem(SKEY, JSON.stringify(settings)); } catch (e) {} };
  function applyTheme() {
    var t = settings.theme;
    if (t !== 'light' && t !== 'dark') t = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    var u = document.querySelector('#btnTheme use'); if (u) u.setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon');
    var u2 = document.querySelector('#btnTheme'); if (u2) u2.title = t === 'dark' ? '切换为浅色' : '切换为深色';
  }
  function applyDense() {
    document.body.setAttribute('data-dense', settings.dense || '');
  }
  NHX.applyTheme = applyTheme;

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var qi = raw.indexOf('?');
    var pathPart = qi >= 0 ? raw.slice(0, qi) : raw;
    var queryPart = qi >= 0 ? raw.slice(qi + 1) : '';
    var segs = pathPart.split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    var query = {};
    queryPart.split('&').forEach(function (kv) {
      if (!kv) return; var q = kv.split('=');
      try { query[decodeURIComponent(q[0])] = decodeURIComponent((q[1] || '').replace(/\+/g, ' ')); } catch (e) {}
    });
    return { route: segs[0] || 'home', params: segs.slice(1), query: query };
  }
  NHX.parseHash = parseHash;
  NHX.go = function (h) { if (location.hash === h) NHX.render(); else location.hash = h; };

  var currentRoute = 'home';
  NHX.render = function () {
    NHX.closeDrawer(); NHX.closeModal();
    var p = parseHash();
    var pg = NHX.pages[p.route] || NHX.pages.home;
    currentRoute = p.route;
    $$('#railNav .nav-item').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-r') === p.route); });
    $('#rail').classList.remove('open'); $('#railMask').classList.remove('show');
    var view = $('#view');
    view.innerHTML = '<div class="empty">载入中…</div>';
    var main = $('#main'); main.scrollTop = 0;
    var t = (pg.title || '') ? (pg.title + ' · ') : '';
    document.title = t + '倪海厦 · 经方中医';
    Promise.resolve()
      .then(function () { return pg.render ? pg.render(view, p.params, p.query) : null; })
      .catch(function (err) {
        console.error(err);
        view.innerHTML = '<div class="empty"><b>页面加载出错</b><br>' + esc(err && err.message ? err.message : String(err)) + '<br><br><button class="btn" onclick="location.reload()">重新载入</button></div>';
      });
  };

  /* ---------------- 抽屉 / 弹窗 ---------------- */
  var drawerEl = null;
  NHX.drawer = function (o) {
    NHX.closeDrawer();
    var mask = document.createElement('div');
    mask.className = 'drawer-mask';
    mask.innerHTML = '<div class="drawer" role="dialog" aria-modal="true"><div class="drawer-head"><div><h2>' + o.title + '</h2>' +
      (o.sub ? '<div class="sub">' + o.sub + '</div>' : '') +
      '</div><button class="iconbtn x" aria-label="关闭">' + icon('x') + '</button></div><div class="drawer-body">' + o.body + '</div></div>';
    mask.addEventListener('click', function (e) { if (e.target === mask) NHX.closeDrawer(); });
    mask.querySelector('.x').addEventListener('click', NHX.closeDrawer);
    var root = $('#modalRoot'); root.innerHTML = ''; root.appendChild(mask);
    drawerEl = mask;
    if (typeof o.after === 'function') o.after(mask);
    return mask;
  };
  NHX.closeDrawer = function () {
    if (drawerEl) { var r = $('#modalRoot'); if (r && drawerEl.parentNode === r) r.removeChild(drawerEl); drawerEl = null; }
  };
  var modalEl = null;
  NHX.modal = function (html) {
    NHX.closeModal();
    var mask = document.createElement('div');
    mask.className = 'modal-mask';
    mask.innerHTML = '<div class="modal">' + html + '</div>';
    mask.addEventListener('click', function (e) { if (e.target === mask) NHX.closeModal(); });
    var x = mask.querySelector('.x'); if (x) x.addEventListener('click', NHX.closeModal);
    $('#modalRoot').appendChild(mask); modalEl = mask;
    return mask;
  };
  NHX.closeModal = function () { if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl); modalEl = null; };

  /* ---------------- 设置弹窗 ---------------- */
  NHX.openSettings = function () {
    var s = settings;
    var html = '<h2>' + icon('set') + ' 设置<button class="iconbtn x" aria-label="关闭">' + icon('x') + '</button></h2>' +
      '<p class="sub">所有设置只保存在本机浏览器中，不会上传到任何服务器。</p>' +
      '<label>主题</label><div class="chips" id="setTheme">' +
      '<span class="chip" data-v="">跟随系统</span><span class="chip" data-v="light">浅色 · 宣纸</span><span class="chip" data-v="dark">深色 · 墨夜</span></div>' +
      '<label>阅读密度</label><div class="chips" id="setDense">' +
      '<span class="chip" data-v="">标准</span><span class="chip" data-v="compact">紧凑</span><span class="chip" data-v="loose">宽松</span></div>' +
      '<label>AI 接口（可选，用于「倪师问答」联网生成）</label>' +
      '<div class="row"><div><input type="text" id="setUrl" placeholder="https://api.openai.com/v1" value="' + esc(s.apiUrl) + '"></div></div>' +
      '<div class="row" style="margin-top:8px"><div style="display:flex;gap:8px;align-items:center"><input type="password" id="setKey" placeholder="API Key（留空则用本地规则引擎）" value="' + esc(s.apiKey) + '" style="flex:1"><button class="btn ghost sm" id="setClearKey" type="button">清除密钥</button></div></div>' +
      '<div class="row" style="margin-top:8px"><div><input type="text" id="setModel" placeholder="模型名，如 qwen-plus / gpt-4o-mini" value="' + esc(s.apiModel) + '"></div></div>' +
      '<div class="note">不填 Key 时，「倪师问答」使用内置的本地检索与方证推理引擎作答，完全离线可用。填写后，会把你输入的问题与本地检索到的中医资料（会离开本机）发给你指定的大模型接口，由模型组织成倪师口吻的回答。请自行确认该接口的隐私政策。<br>接口地址须以 https:// 开头；本机调试可用 http://localhost 或 http://127.0.0.1。密钥仅保存在本机浏览器 localStorage，<b>以明文形式保存、未加密</b>，请勿在公用电脑上保存；不使用时可用上方「清除密钥」按钮立即移除。</div>' +
      '<div class="actions"><button class="btn" id="setCancel">取消</button><button class="btn pri" id="setSave">保存</button></div>';
    var m = NHX.modal(html);
    $('#setClearKey', m).addEventListener('click', function () {
      $('#setKey', m).value = '';
      s.apiKey = ''; s.useApi = false; NHX.saveSettings();
      toast('已清除 API 密钥，联网问答已关闭');
    });
    function markChips(sel, val) { $$(sel + ' .chip', m).forEach(function (c) { c.classList.toggle('on', (c.getAttribute('data-v') || '') === (val || '')); }); }
    markChips('#setTheme', s.theme); markChips('#setDense', s.dense);
    $$('#setTheme .chip', m).forEach(function (c) { c.addEventListener('click', function () { s.theme = c.getAttribute('data-v'); markChips('#setTheme', s.theme); NHX.saveSettings(); applyTheme(); }); });
    $$('#setDense .chip', m).forEach(function (c) { c.addEventListener('click', function () { s.dense = c.getAttribute('data-v'); markChips('#setDense', s.dense); NHX.saveSettings(); applyDense(); }); });
    $('#setCancel', m).addEventListener('click', NHX.closeModal);
    $('#setSave', m).addEventListener('click', function () {
      var u = $('#setUrl', m).value.trim();
      if (u) {
        if (!/^https?:\/\//i.test(u)) { toast('接口地址须以 http:// 或 https:// 开头'); return; }
        var isLocal = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])/i.test(u);
        if (!/^https:\/\//i.test(u) && !isLocal) { toast('为了传输安全，接口地址请使用 https://（本机调试可用 http://localhost）'); return; }
        if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(u)) { toast('接口地址格式不正确，请检查是否写完整'); return; }
      }
      s.apiUrl = u; s.apiKey = $('#setKey', m).value.trim(); s.apiModel = $('#setModel', m).value.trim();
      NHX.saveSettings(); NHX.closeModal(); toast('设置已保存');
    });
  };

  /* ---------------- 全局搜索面板 ---------------- */
  NHX.palette = function () {
    var mask = document.createElement('div');
    mask.className = 'palette-mask';
    mask.innerHTML = '<div class="palette"><div class="field">' + icon('search') +
      '<input type="text" id="palIn" placeholder="搜索方剂 / 本草 / 穴位 / 病名…" autocomplete="off" spellcheck="false"></div>' +
      '<div class="palette-list" id="palList"><div class="pal-empty">输入关键字开始搜索</div></div></div>';
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    document.body.appendChild(mask);
    var input = $('#palIn', mask), list = $('#palList', mask);
    setTimeout(function () { input.focus(); }, 30);
    function close() { document.removeEventListener('keydown', onKey, true); if (mask.parentNode) mask.parentNode.removeChild(mask); }
    var cur = [];
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Enter') { if (cur.length) { close(); NHX.go(cur[0].u); } }
    }
    document.addEventListener('keydown', onKey, true);
    var items = [];
    NHX.load('formulas', 'herbs', 'acupoints', 'misc').then(function (d) {
      var f = NHX.D.formulas || [], h = NHX.D.herbs || [], a = NHX.D.acupoints || [], mi = NHX.D.misc || {};
      f.forEach(function (x) { items.push({ t: '方剂', k: 'f', n: x.n, s: (x.al || []).join(' ') + ' ' + x.ind, u: '#/fang/' + encodeURIComponent(x.n), raw: x }); });
      h.forEach(function (x) { items.push({ t: '本草', k: 'h', n: x.n, s: x.na + ' ' + x.a, u: '#/ben/' + encodeURIComponent(x.n), raw: x }); });
      a.forEach(function (x) { items.push({ t: '穴位', k: 'a', n: x.n, s: x.m + ' ' + x.ds, u: '#/xue/' + encodeURIComponent(x.n), raw: x }); });
      (mi.dis || []).forEach(function (x) { items.push({ t: '病名', k: 'd', n: x.a + ' → ' + (x.m || []).join('、'), s: x.no || '', u: '#/an?q=' + encodeURIComponent(x.a), raw: x }); });
      doSearch();
    }).catch(function () {});
    function doSearch() {
      var q = input.value.trim().toLowerCase();
      if (!q) { list.innerHTML = '<div class="pal-empty">输入关键字开始搜索<br><span style="font-size:12px">如：桂枝 ｜ 太阳病 ｜ 失眠 ｜ 足三里</span></div>'; cur = []; return; }
      /* 搜索词扩展：利用引擎里的同义词/别名表，让"厌食"也能搜到"食不下""小建中汤"等 */
      var qs = [q];
      if (NHX.engine && NHX.engine.searchExpand) {
        NHX.engine.searchExpand(input.value.trim()).forEach(function (x) {
          var xl = x.toLowerCase();
          if (xl !== q && qs.indexOf(xl) < 0) qs.push(xl);
        });
      }
      /* 先全量扫描完成评分，再做类别配额与排序，避免某一类占满名额导致后面的类目漏检 */
      var hits = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var nm = String(it.n).toLowerCase();
        var sc = 0;
        for (var qi = 0; qi < qs.length; qi++) {
          var qq = qs[qi];
          var s = nm.indexOf(qq) === 0 ? 3 : (nm.indexOf(qq) >= 0 ? 2 : (String(it.s).toLowerCase().indexOf(qq) >= 0 ? 1 : 0));
          if (s > sc) sc = s;
          if (sc === 3) break;
        }
        if (sc) hits.push({ sc: sc, it: it });
      }
      if (!hits.length) { list.innerHTML = '<div class="pal-empty">没有找到「' + esc(q) + '」，试试别的关键字</div>'; cur = []; return; }
      hits.sort(function (a, b) { return b.sc - a.sc; });
      /* 统计每类命中总数；每类先各取 12 条，保证四类都露面，剩余名额按分数补满 */
      var totals = {};
      hits.forEach(function (h) { totals[h.it.t] = (totals[h.it.t] || 0) + 1; });
      var PER = 12, LIMIT = 48, picked = [], cnt = {};
      hits.forEach(function (h) { cnt[h.it.t] = cnt[h.it.t] || 0; if (cnt[h.it.t] < PER) { cnt[h.it.t]++; picked.push(h); } });
      for (var k = 0; k < hits.length && picked.length < LIMIT; k++) {
        if (picked.indexOf(hits[k]) < 0) picked.push(hits[k]);
      }
      picked = picked.slice(0, LIMIT);
      /* 显示时按类别分组（保持分数序），组内仍按分数从高到低 */
      var order = [], grp = {};
      picked.forEach(function (h) {
        var t = h.it.t;
        if (!grp[t]) { grp[t] = []; order.push(t); }
        grp[t].push(h);
      });
      cur = [];
      var html = '';
      order.forEach(function (t) {
        html += '<div class="palette-grp">' + t + ' <span style="font-weight:400;opacity:.6">' + totals[t] + ' 条</span></div>';
        grp[t].forEach(function (h) {
          cur.push({ u: h.it.u });
          var sub = String(h.it.s || '').replace(/<[^>]+>/g, '').slice(0, 46);
          html += '<div class="pal-item" data-u="' + esc(h.it.u) + '"><span class="t">' + esc(h.it.n) + '</span><span class="s">' + esc(sub) + '</span><span class="tag">' + h.it.t + '</span></div>';
        });
      });
      list.innerHTML = html;
      $$('.pal-item', list).forEach(function (elm) {
        elm.addEventListener('click', function () { var u = elm.getAttribute('data-u'); close(); NHX.go(u); });
      });
    }
    input.addEventListener('input', debounce(doSearch, 90));
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && cur.length) { close(); NHX.go(cur[0].u); } });
  };

  /* ---------------- 全局绑定 ---------------- */
  function bindGlobal() {
    $('#btnTheme').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      settings.theme = cur === 'dark' ? 'light' : 'dark'; NHX.saveSettings(); applyTheme();
    });
    $('#btnSettings').addEventListener('click', NHX.openSettings);
    $('#btnSearch').addEventListener('click', NHX.palette);
    $('#btnMenu').addEventListener('click', function () { $('#rail').classList.toggle('open'); $('#railMask').classList.toggle('show'); });
    $('#railMask').addEventListener('click', function () { $('#rail').classList.remove('open'); $('#railMask').classList.remove('show'); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); NHX.palette(); }
      else if (e.key === 'Escape') { NHX.closeDrawer(); NHX.closeModal(); }
    });
    window.addEventListener('hashchange', NHX.render);
  }

  NHX.boot = function () {
    applyTheme(); applyDense(); bindGlobal();
    NHX.load('stats').then(function () {
      var b = $('#boot');
      if (b) { b.classList.add('hide'); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 320); }
      NHX.render();
    }).catch(function (e) {
      var b = $('#boot'); if (b) b.innerHTML = '<div style="max-width:420px;text-align:center;line-height:2">数据载入失败。<br>请确认 data 目录与 index.html 在同一目录，或重新运行 <code>python build/pack.py</code> 生成数据。</div>';
    });
  };
})();
