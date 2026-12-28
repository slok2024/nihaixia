/* ===== 医案库 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var tab = 'table';            // table | yian
  var st = { q: '', year: '', formula: '', limit: 40 };
  var ys = { q: '', mer: '', limit: 30 };
  var years = [], merList = [];

  function loadData() {
    return NHX.load('cases', 'yian').then(function () {
      if (!years.length) {
        var set = {};
        (NHX.D.cases || []).forEach(function (c) {
          var m = /^(19|20)\d{2}/.exec(c.d || '');
          if (m) set[m[0]] = 1;
        });
        years = Object.keys(set).sort().reverse();
        var mc = {};
        (NHX.D.yian || []).forEach(function (y) {
          if (y.m) y.m.split(/[、,，\s]+/).forEach(function (x) { if (x && x !== '无') mc[x] = (mc[x] || 0) + 1; });
        });
        merList = Object.keys(mc).sort(function (a, b) { return mc[b] - mc[a]; });
      }
    });
  }

  function dash(v) { return !v || v === '---' ? '' : v; }
  function md(s) { return NHX.md2html(s || ''); }
  function plain(s) { return String(s || '').replace(/\*\*/g, '').replace(/\n+/g, ' '); }

  /* ---------- 病例详情 ---------- */
  function openCase(no) {
    var c = (NHX.D.cases || []).filter(function (x) { return String(x.n) === String(no); })[0];
    if (!c) { NHX.toast('未找到该病例'); return; }
    var rows = [
      ['日期', c.d], ['患者', c.p], ['主要诊断', c.dx], ['中医病因病机', c.bj], ['西医背景', c.xy],
      ['方剂与剂量', c.f], ['针灸方案', c.z], ['中医治则', c.zf], ['疗程结果', c.lc], ['生活医嘱', c.ys], ['倪师核心观点', c.gd]
    ];
    var html = '<div class="dblock"><h3>病例概要</h3><div class="link-list">' +
      '<span class="tag red">#' + esc(c.n) + '</span>' + (dash(c.d) ? '<span class="tag">' + esc(c.d) + '</span>' : '') +
      (dash(c.p) ? '<span class="tag jade">' + esc(c.p) + '</span>' : '') + '</div></div>';
    rows.forEach(function (r) {
      if (!dash(r[1])) return;
      html += '<div class="dblock"><h3>' + esc(r[0]) + '</h3><div class="md case-md">' + md(r[1]) + '</div></div>';
    });
    /* 关联全文医案 */
    var rel = [];
    (NHX.D.yian || []).forEach(function (y, yi) {
      if (rel.length >= 4) return;
      var ok = false;
      if (c.d && y.d && String(c.d).slice(0, 10) === String(y.d).slice(0, 10)) ok = true;
      if (c.dx && y.b && (String(y.b).indexOf(String(c.dx).slice(0, 4)) >= 0 || String(c.dx).indexOf(String(y.b).slice(0, 4)) >= 0)) ok = true;
      if (ok) rel.push({ y: y, i: yi });
    });
    if (rel.length) {
      html += '<div class="dblock"><h3>相关全文医案</h3>' + rel.map(function (r) {
        return '<div class="mini-case ylink" data-t="' + esc(r.y.t) + '" data-i="' + r.i + '"><div class="t">' + esc(r.y.t) + '</div><div class="m">' + esc(r.y.d || '') + ' · ' + esc(r.y.b || '') + '</div></div>';
      }).join('') + '</div>';
    }
    /* 处方反查 */
    var fhits = [];
    (NHX.D.formulas || []).forEach(function (f) {
      if (fhits.length >= 6) return;
      if ((c.f || '').indexOf(f.n) >= 0) fhits.push(f.n);
    });
    if (fhits.length) {
      html += '<div class="dblock"><h3>本案用方</h3><div class="link-list">' + fhits.map(function (n) {
        return '<span class="chip relf" data-n="' + esc(n) + '">' + esc(n) + '</span>';
      }).join('') + '</div></div>';
    }
    html += '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    NHX.drawer({
      title: '病例 #' + esc(c.n), sub: esc(c.dx || '') + (dash(c.d) ? '　·　' + esc(c.d) : '') + (dash(c.p) ? '　·　' + esc(c.p) : ''),
      body: html,
      after: function (m) {
        $$('.ylink', m).forEach(function (el) {
          el.addEventListener('click', function () {
            var di = el.getAttribute('data-i');
            openYian(el.getAttribute('data-t'), di !== null && di !== '' ? parseInt(di, 10) : undefined);
          });
        });
        $$('.relf', m).forEach(function (el) {
          el.addEventListener('click', function () { if (NHX.openFormula) NHX.openFormula(el.getAttribute('data-n')); });
        });
      }
    });
  }
  NHX.openCase = openCase;

  /* ---------- 全文医案详情 ----------
   * 用数据下标 index 定位，而非标题：410 篇中有 12 组同名（来诊原因、问诊、脉诊…），
   * 仅凭标题只能取到第一条，且无法定位到用户点的那一条。
   * 兼容旧调用：只传标题时按标题回退找第一条。 */
  function openYian(t, idx) {
    var arr = NHX.D.yian || [];
    var y = null;
    if (typeof idx === 'number' && idx >= 0 && idx < arr.length && (!t || arr[idx].t === t)) y = arr[idx];
    if (!y) y = arr.filter(function (x) { return x.t === t; })[0];
    if (!y) { NHX.toast('未找到该医案'); return; }
    var html = '<div class="link-list" style="margin-bottom:14px">' +
      (y.d ? '<span class="tag blue">' + esc(y.d) + '</span>' : '') +
      (y.b ? '<span class="tag amber">' + esc(y.b) + '</span>' : '') +
      (y.m ? '<span class="tag red">' + esc(y.m) + '</span>' : '') +
      (y.f ? '<span class="tag jade">' + esc(y.f) + '</span>' : '') + '</div>' +
      '<div class="md">' + md(y.c || '') + '</div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    NHX.drawer({
      title: esc(y.t || '医案'), sub: [y.d, y.b, y.m].filter(Boolean).map(esc).join('　·　'), body: html,
      after: function (m) {
        /* 正文中提到的方名加链接 */
        $$('.md strong', m).forEach(function () {});
      }
    });
  }
  NHX.openYian = openYian;

  /* ---------- 病例表 tab ---------- */
  function renderTable(box) {
    var list = NHX.D.cases || [];
    box.innerHTML =
      '<div class="filterbar">' +
        '<div class="filterrow"><div class="field" style="max-width:460px">' + icon('search') +
          '<input type="text" id="aq" placeholder="搜索诊断 / 症状 / 方剂 / 倪师观点，如：失眠 桂枝汤 肝癌" autocomplete="off" value="' + esc(st.q) + '"></div>' +
          '<span class="res-count" id="acount"></span></div>' +
        '<div class="filterrow"><span class="lbl">年份</span><div class="chips" id="ayear">' +
          '<span class="chip' + (st.year === '' ? ' on' : '') + '" data-v="">全部</span>' +
          years.map(function (y) { return '<span class="chip blue' + (st.year === y ? ' on' : '') + '" data-v="' + y + '">' + y + '</span>'; }).join('') +
        '</div></div>' +
        '<div class="filterrow"><span class="lbl">常用方</span><div class="chips" id="af">' +
          '<span class="chip' + (st.formula === '' ? ' on' : '') + '" data-v="">全部</span>' +
          ['桂枝汤', '麻黄汤', '小柴胡汤', '白虎汤', '承气汤', '四逆汤', '理中汤', '当归四逆汤', '炙甘草汤', '小青龙汤'].map(function (n) {
            return '<span class="chip jade' + (st.formula === n ? ' on' : '') + '" data-v="' + esc(n) + '">' + esc(n) + '</span>';
          }).join('') +
        '</div></div>' +
      '</div>' +
      '<div id="alist"></div><div class="more-wrap" id="amore"></div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

    function refresh() {
      var q = st.q.trim().toLowerCase();
      var rows = list.filter(function (c) {
        if (c.n === '1' && c.dx === '---') return false;
        if (st.year && String(c.d || '').indexOf(st.year) !== 0) return false;
        if (st.formula && ((c.f || '') + (c.zf || '')).indexOf(st.formula) < 0) return false;
        if (!q) return true;
        return ((c.dx || '') + ' ' + (c.bj || '') + ' ' + (c.f || '') + ' ' + (c.gd || '') + ' ' + (c.lc || '') + ' ' + (c.z || '') + ' ' + (c.p || '')).toLowerCase().indexOf(q) >= 0;
      });
      $('#acount', box).textContent = rows.length + ' / ' + list.length + ' 例';
      var show = rows.slice(0, st.limit);
      $('#alist', box).innerHTML = show.length ? show.map(function (c) {
        return '<div class="case-row" data-n="' + esc(c.n) + '">' +
          '<div class="h"><span class="no">#' + esc(c.n) + '</span><span class="dx">' + esc(c.dx || '—') + '</span>' +
            (c.d ? '<span class="dt">' + esc(String(c.d).slice(0, 10)) + '</span>' : '') +
            (c.p ? '<span class="tag line" style="height:18px">' + esc(c.p) + '</span>' : '') + '</div>' +
          (c.f && c.f !== '---' ? '<div class="f">方：' + esc(plain(c.f).slice(0, 110)) + '</div>' : '') +
          (c.gd && c.gd !== '---' ? '<div class="gd">倪师：' + esc(plain(c.gd).slice(0, 90)) + '</div>' : '') +
          '</div>';
      }).join('') : '<div class="empty">没有符合条件的医案。</div>';
      $$('.case-row', box).forEach(function (el) { el.addEventListener('click', function () { openCase(el.getAttribute('data-n')); }); });
      var more = $('#amore', box);
      if (rows.length > st.limit) more.innerHTML = '<button class="btn" id="amoreBtn">加载更多（还有 ' + (rows.length - st.limit) + ' 例）</button>';
      else more.innerHTML = '';
      var mb = $('#amoreBtn', box); if (mb) mb.addEventListener('click', function () { st.limit += 40; refresh(); });
    }
    function bindChips(sel, key) {
      $$(sel + ' .chip', box).forEach(function (c) {
        c.addEventListener('click', function () {
          $$(sel + ' .chip', box).forEach(function (x) { x.classList.remove('on'); });
          c.classList.add('on'); st[key] = c.getAttribute('data-v'); st.limit = 40; refresh();
        });
      });
    }
    bindChips('#ayear', 'year'); bindChips('#af', 'formula');
    $('#aq', box).addEventListener('input', NHX.debounce(function (e) { st.q = e.target.value; st.limit = 40; refresh(); }, 160));
    refresh();
  }

  /* ---------- 全文医案 tab ---------- */
  function renderYian(box) {
    var list = NHX.D.yian || [];
    box.innerHTML =
      '<div class="filterbar">' +
        '<div class="filterrow"><div class="field" style="max-width:460px">' + icon('search') +
          '<input type="text" id="yq" placeholder="搜索医案标题 / 疾病 / 正文，如：乳癌 失眠 感冒" autocomplete="off" value="' + esc(ys.q) + '"></div>' +
          '<span class="res-count" id="ycount"></span></div>' +
        '<div class="filterrow"><span class="lbl">六经</span><div class="chips" id="ymer">' +
          '<span class="chip' + (ys.mer === '' ? ' on' : '') + '" data-v="">全部</span>' +
          merList.map(function (m) { return '<span class="chip red' + (ys.mer === m ? ' on' : '') + '" data-v="' + esc(m) + '">' + esc(m) + '</span>'; }).join('') +
        '</div></div>' +
      '</div>' +
      '<div id="ylist"></div><div class="more-wrap" id="ymore"></div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

    function refresh() {
      var q = ys.q.trim().toLowerCase();
      var rows = [];
      list.forEach(function (y, i) {
        if (ys.mer && String(y.m || '').indexOf(ys.mer) < 0) return;
        if (q && ((y.t || '') + ' ' + (y.b || '') + ' ' + (y.c || '')).toLowerCase().indexOf(q) < 0) return;
        rows.push({ y: y, i: i });
      });
      $('#ycount', box).textContent = rows.length + ' / ' + list.length + ' 篇';
      var show = rows.slice(0, ys.limit);
      $('#ylist', box).innerHTML = show.length ? show.map(function (r) {
        var y = r.y;
        var snip = plain(y.c || '').replace(/^\*\*(日期|疾病|六经)\*\*：.*?(?=\S)/g, '').slice(0, 90);
        return '<div class="case-row yrow" data-t="' + esc(y.t) + '" data-i="' + r.i + '">' +
          '<div class="h"><span class="dx">' + esc(y.t || '') + '</span>' +
            (y.d ? '<span class="dt">' + esc(y.d) + '</span>' : '') +
            (y.m ? '<span class="tag red" style="height:18px">' + esc(y.m) + '</span>' : '') +
            (y.b ? '<span class="tag amber" style="height:18px">' + esc(y.b) + '</span>' : '') + '</div>' +
          '<div class="f">' + esc(snip) + '</div></div>';
      }).join('') : '<div class="empty">没有符合条件的医案。</div>';
      $$('.yrow', box).forEach(function (el) {
        el.addEventListener('click', function () {
          var di = el.getAttribute('data-i');
          openYian(el.getAttribute('data-t'), di !== null && di !== '' ? parseInt(di, 10) : undefined);
        });
      });
      var more = $('#ymore', box);
      if (rows.length > ys.limit) more.innerHTML = '<button class="btn" id="ymoreBtn">加载更多（还有 ' + (rows.length - ys.limit) + ' 篇）</button>';
      else more.innerHTML = '';
      var mb = $('#ymoreBtn', box); if (mb) mb.addEventListener('click', function () { ys.limit += 30; refresh(); });
    }
    $$('#ymer .chip', box).forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#ymer .chip', box).forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); ys.mer = c.getAttribute('data-v'); ys.limit = 30; refresh();
      });
    });
    $('#yq', box).addEventListener('input', NHX.debounce(function (e) { ys.q = e.target.value; ys.limit = 30; refresh(); }, 160));
    refresh();
  }

  NHX.pages.an = {
    title: '医案库',
    render: function (view, params, query) {
      if (query && query.q) st.q = String(query.q);
      if (query && query.no) { st.q = ''; }

      view.innerHTML = '<div class="page-head"><div><h1>医案库 <span class="em">·</span> 倪师临证实录</h1>' +
        '<p>收录 ' + ((NHX.D.stats.cases || 1257) - 1) + ' 例结构化病例与 ' + (NHX.D.stats.yian || 410) + ' 篇全文医案，含日期、患者、诊断、病因病机、方剂、针灸、治则与倪师点评。</p></div>' +
        '<span class="tag amber">' + (NHX.D.stats.cases || 0) + ' 例</span></div>' +
        '<div class="src-tabs" id="atabs"></div><div id="atabbody"><div class="empty">正在载入医案数据…</div></div>';

      var tabsBox = $('#atabs', view), bodyBox = $('#atabbody', view);
      function drawTabs() {
        var c = (NHX.D.cases || []).length, y = (NHX.D.yian || []).length;
        tabsBox.innerHTML =
          '<button class="' + (tab === 'table' ? 'on' : '') + '" data-k="table">结构化病例<span class="n">' + c + '</span></button>' +
          '<button class="' + (tab === 'yian' ? 'on' : '') + '" data-k="yian">全文医案<span class="n">' + y + '</span></button>';
        $$('button', tabsBox).forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-k'); drawTabs(); renderTab(); }); });
      }
      function renderTab() { if (tab === 'table') renderTable(bodyBox); else renderYian(bodyBox); }

      drawTabs();
      loadData().then(function () { drawTabs(); renderTab(); if (query && query.no) openCase(query.no); })
        .catch(function (e) { bodyBox.innerHTML = '<div class="empty">载入失败：' + esc(e.message || e) + '</div>'; });
    }
  };
})();
