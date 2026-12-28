/* ===== 针灸穴位 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var tab = 'acu', acuMer = '', acuQ = '', acuLimit = 96, acuSort = 'mer';
  var rxCat = 'all', rxQ = '', rxLimit = 40, earRg = '', earQ = '';
  var E_SRC = { acu: 'acupoints', rx: 'acupuncture', ear: 'misc' };

  function ensure(src) {
    if (src === 'acu' || src === 'acupoints') return NHX.load('acupoints');
    if (src === 'rx' || src === 'acupuncture') return NHX.load('acupuncture');
    return NHX.load('misc');
  }

  /* ---------- 穴位详情 ---------- */
  function openAcu(name) {
    var a = (NHX.D.acupoints || []).filter(function (x) { return x.n === name || x.n === name + '穴'; })[0];
    if (!a) { NHX.toast('未找到穴位：' + name); return; }
    var html = '';
    if (a.at) html += '<div class="dblock"><h3>穴性</h3><p>' + esc(a.at) + '</p></div>';
    if (a.lo) html += '<div class="dblock"><h3>定位</h3><p>' + esc(a.lo) + '</p></div>';
    if (a.ds) html += '<div class="dblock"><h3>主治</h3><p>' + esc(a.ds) + '</p></div>';
    if (a.nd) html += '<div class="dblock"><h3>针法</h3><p>' + esc(a.nd) + '</p></div>';
    if (a.mx) html += '<div class="dblock"><h3>灸法</h3><p>' + esc(a.mx) + '</p></div>';
    if (a.cn) html += '<div class="dblock"><h3>倪师讲义摘录</h3><div class="md">' + NHX.md2html(a.cn) + '</div></div>';
    if (a.ct) html += '<div class="dblock"><h3>禁忌</h3><div class="quote">' + esc(a.ct) + '</div></div>';
    html += '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    NHX.drawer({ title: esc(a.n), sub: '归经：' + esc(a.m || '—'), body: html });
  }
  NHX.openAcupoint = openAcu;

  /* ---------- 穴位 tab ---------- */
  function renderAcu(box) {
    var list = NHX.D.acupoints || [];
    var byMer = {};
    list.forEach(function (a) { byMer[a.m] = (byMer[a.m] || 0) + 1; });
    var mers = Object.keys(byMer).sort(function (a, b) {
      if (a === '经外奇穴') return 1; if (b === '经外奇穴') return -1;
      return byMer[b] - byMer[a];
    });
    box.innerHTML =
      '<div class="filterbar">' +
        '<div class="filterrow"><div class="field" style="max-width:440px">' + icon('search') +
          '<input type="text" id="xq" placeholder="搜索穴位名 / 主治 / 定位，如：头痛 失眠 合谷" autocomplete="off" value="' + esc(acuQ) + '"></div>' +
          '<span class="res-count" id="xcount"></span></div>' +
        '<div class="filterrow"><span class="lbl">归经</span><div class="chips" id="xmer">' +
          '<span class="chip' + (acuMer === '' ? ' on' : '') + '" data-v="">全部</span>' +
          mers.map(function (m) { return '<span class="chip blue' + (acuMer === m ? ' on' : '') + '" data-v="' + esc(m) + '">' + esc(m) + '<span class="n">' + byMer[m] + '</span></span>'; }).join('') +
        '</div></div>' +
      '</div>' +
      '<div class="grid g-auto" id="xgrid"></div><div class="more-wrap" id="xmore"></div>';

    function refresh() {
      var q = acuQ.trim().toLowerCase();
      var arr = list.filter(function (a) {
        if (acuMer && a.m !== acuMer) return false;
        if (!q) return true;
        return ((a.n + ' ' + (a.ds || '') + ' ' + (a.lo || '') + ' ' + (a.at || '')).toLowerCase()).indexOf(q) >= 0;
      });
      if (acuSort === 'mer') {
        arr.sort(function (a, b) { return mers.indexOf(a.m) - mers.indexOf(b.m) || 0; });
      }
      $('#xcount', box).textContent = arr.length + ' / ' + list.length + ' 穴';
      var show = arr.slice(0, acuLimit);
      $('#xgrid', box).innerHTML = show.length ? show.map(function (a) {
        return '<div class="hcard acard" data-n="' + esc(a.n) + '">' +
          '<div class="nm">' + esc(a.n) + '</div>' +
          '<div class="na">' + esc(a.m || '') + '</div>' +
          '<div class="act">' + esc((a.ds || a.at || '').replace(/\s+/g, ' ').slice(0, 64)) + '</div></div>';
      }).join('') : '<div class="empty">没有找到相关穴位。</div>';
      $$('.hcard', box).forEach(function (el) { el.addEventListener('click', function () { openAcu(el.getAttribute('data-n')); }); });
      var more = $('#xmore', box);
      if (arr.length > acuLimit) more.innerHTML = '<button class="btn" id="xmoreBtn">加载更多（还有 ' + (arr.length - acuLimit) + ' 穴）</button>';
      else more.innerHTML = '';
      var mb = $('#xmoreBtn', box); if (mb) mb.addEventListener('click', function () { acuLimit += 96; refresh(); });
    }
    $$('#xmer .chip', box).forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#xmer .chip', box).forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); acuMer = c.getAttribute('data-v'); acuLimit = 96; refresh();
      });
    });
    $('#xq', box).addEventListener('input', NHX.debounce(function (e) { acuQ = e.target.value; acuLimit = 96; refresh(); }, 140));
    refresh();
  }

  /* ---------- 处方 tab ---------- */
  function openRx(p, catName) {
    var html = '';
    var sites = (p.p || []).filter(function (x) { return x[0]; });
    var need = sites.filter(function (x) { return x[1]; });
    if (need.length) {
      html += '<div class="dblock"><h3>针法穴组</h3><div class="link-list">' + need.map(function (x) {
        return '<span class="chip jade">' + esc(x[0]) + '　' + esc(x[1]) + '</span>';
      }).join('') + '</div></div>';
    }
    var allYes = sites.map(function (x) { return x[0]; });
    if (allYes.length) {
      html += '<div class="dblock"><h3>取穴（共 ' + allYes.length + ' 穴）</h3><div class="link-list">' + allYes.map(function (nm) {
        return '<span class="chip blue aculink" data-n="' + esc(nm.replace(/^耳穴:/, '')) + '">' + esc(nm) + '</span>';
      }).join('') + '</div></div>';
    }
    if (p.no) html += '<div class="dblock"><h3>配穴思路</h3><p>' + esc(p.no) + '</p></div>';
    if (p.sr) html += '<div class="dblock"><h3>出处</h3><p class="small muted">' + esc(p.sr) + '</p></div>';
    html += '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    NHX.drawer({
      title: esc(p.s || p.n || '针灸处方'), sub: '类别：' + esc(catName || '—'), body: html,
      after: function (m) {
        $$('.aculink', m).forEach(function (el) {
          el.addEventListener('click', function () {
            var n = el.getAttribute('data-n');
            var hit = (NHX.D.acupoints || []).some(function (a) { return a.n === n || a.n === n + '穴'; });
            if (hit) openAcu(n); else NHX.toast('穴位库中未单列「' + n + '」');
          });
        });
      }
    });
  }

  function renderRx(box) {
    var acu = NHX.D.acupuncture || { cats: [], pen: [] };
    var cats = acu.cats || [], pen = acu.pen || [];
    var total = cats.reduce(function (n, c) { return n + c.e.length; }, 0);
    var html = '<div class="filterbar">' +
      '<div class="filterrow"><div class="field" style="max-width:440px">' + icon('search') +
      '<input type="text" id="rxq" placeholder="搜索症状 / 病名 / 穴位，如：失眠 高血压 足三里" autocomplete="off" value="' + esc(rxQ) + '"></div>' +
      '<span class="res-count" id="rxcount"></span></div>' +
      '<div class="filterrow"><span class="lbl">病症分类</span><div class="chips" id="rxcat"></div></div></div>' +
      '<div id="rxlist"></div><div class="more-wrap" id="rxmore"></div>';

    if (pen.length) {
      html += '<div class="sec-t" style="margin-top:26px">倪海厦透针法 <small>共 ' + pen.length + ' 组</small></div><div class="grid g2" id="penlist"></div>';
    }
    html += '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    box.innerHTML = html;

    $('#rxcat', box).innerHTML = '<span class="chip' + (rxCat === 'all' ? ' on' : '') + '" data-v="all">全部<span class="n">' + total + '</span></span>' +
      cats.map(function (c) { return '<span class="chip' + (rxCat === c.id ? ' on' : '') + '" data-v="' + c.id + '">' + esc(c.n) + '<span class="n">' + c.e.length + '</span></span>'; }).join('');

    function refresh() {
      var q = rxQ.trim().toLowerCase();
      var pool = rxCat === 'all' ? cats : cats.filter(function (c) { return c.id === rxCat; });
      var rows = [];
      pool.forEach(function (c) {
        c.e.forEach(function (e) {
          if (q) {
            var hay = ((e.s || '') + ' ' + (e.al || []).join(' ') + ' ' + (e.p || []).map(function (x) { return x[0]; }).join(' ') + ' ' + (e.no || '')).toLowerCase();
            if (hay.indexOf(q) < 0) return;
          }
          rows.push({ e: e, c: c });
        });
      });
      $('#rxcount', box).textContent = rows.length + ' / ' + total + ' 条';
      var show = rows.slice(0, rxLimit);
      $('#rxlist', box).innerHTML = show.length ? show.map(function (r) {
        var pts = (r.e.p || []).map(function (x) { return x[0]; }).join('、');
        return '<div class="pcard" data-i="' + r.e.id + '" data-c="' + r.c.id + '"><div class="dot"></div><div>' +
          '<div class="nm">' + esc(r.e.s || '') + (r.e.al && r.e.al.length && r.e.al[0] !== r.e.s ? ' <span class="small muted">（' + esc(r.e.al.join('、')) + '）</span>' : '') + '</div>' +
          '<div class="lo">' + (pts ? '取穴：' + esc(pts) : '') + '</div>' +
          '<div class="small muted" style="margin-top:2px"><span class="tag line" style="height:18px">' + esc(r.c.n) + '</span></div></div></div>';
      }).join('') : '<div class="empty">没有找到相关处方。</div>';
      $$('.pcard', box).forEach(function (el) {
        el.addEventListener('click', function () {
          var ci = el.getAttribute('data-c'), id = el.getAttribute('data-i');
          var cc = cats.filter(function (x) { return x.id === ci; })[0];
          var ee = cc && cc.e.filter(function (x) { return String(x.id) === id; })[0];
          if (ee) openRx(ee, cc.n);
        });
      });
      var more = $('#rxmore', box);
      if (rows.length > rxLimit) more.innerHTML = '<button class="btn" id="rxmoreBtn">加载更多（还有 ' + (rows.length - rxLimit) + ' 条）</button>';
      else more.innerHTML = '';
      var mb = $('#rxmoreBtn', box); if (mb) mb.addEventListener('click', function () { rxLimit += 40; refresh(); });
    }
    $$('#rxcat .chip', box).forEach(function (c) { c.addEventListener('click', function () { rxCat = c.getAttribute('data-v'); rxLimit = 40; $$('#rxcat .chip', box).forEach(function (x) { x.classList.remove('on'); }); c.classList.add('on'); refresh(); }); });
    $('#rxq', box).addEventListener('input', NHX.debounce(function (e) { rxQ = e.target.value; rxLimit = 40; refresh(); }, 140));
    refresh();

    if (pen.length) {
      $$('#penlist .pcard', box).length;
      var pl = $('#penlist', box);
      if (pl) {
        pl.innerHTML = pen.map(function (p) {
          return '<div class="pcard penitem" data-i="' + p.id + '"><div class="dot"></div><div>' +
            '<div class="nm">' + esc(p.n || '') + '</div>' +
            '<div class="lo">' + esc((p.ind || []).join('、')) + '</div>' +
            '<div class="small muted" style="margin-top:2px">' + esc((p.sr || '').slice(0, 56)) + '</div></div></div>';
        }).join('');
        $$('.penitem', pl).forEach(function (el) {
          el.addEventListener('click', function () {
            var p = pen.filter(function (x) { return String(x.id) === el.getAttribute('data-i'); })[0];
            if (!p) return;
            var body = '<div class="dblock"><h3>主治</h3><p>' + esc((p.ind || []).join('、')) + '</p></div>' +
              '<div class="dblock"><h3>倪师原话</h3><div class="quote">' + esc(p.sr || '') + '</div></div>' +
              '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
            NHX.drawer({ title: esc(p.n || ''), sub: '倪海厦透针法', body: body });
          });
        });
      }
    }
  }

  /* ---------- 耳穴 tab ---------- */
  function renderEar(box) {
    var misc = NHX.D.misc || {};
    var ears = misc.ear || [], meta = misc.earMeta || { regions: [] };
    var regs = meta.regions || [];

    function refresh() {
      var q = earQ.trim().toLowerCase();
      var arr = ears.filter(function (e) {
        if (earRg && e.rg !== earRg) return false;
        if (!q) return true;
        return ((e.n + ' ' + (e.py || '') + ' ' + (e.cd || '') + ' ' + (e.in || '') + ' ' + (e.lo || '')).toLowerCase()).indexOf(q) >= 0;
      });
      var groups = {};
      arr.forEach(function (e) { (groups[e.rg] = groups[e.rg] || []).push(e); });
      var order = regs.map(function (r) { return r.name; }).filter(function (n) { return groups[n]; });
      Object.keys(groups).forEach(function (n) { if (order.indexOf(n) < 0) order.push(n); });
      $('#earcount', box).textContent = arr.length + ' / ' + ears.length + ' 个耳穴';
      $('#earlist', box).innerHTML = order.length ? order.map(function (rg) {
        return '<div class="sec-t">' + esc(rg) + ' <small>' + groups[rg].length + ' 个</small></div><div class="grid g-auto">' +
          groups[rg].map(function (e) {
            return '<div class="hcard earcard" data-n="' + esc(e.n) + '"><div class="nm">' + esc(e.n) + ' <span class="small muted mono" style="font-family:var(--mono);font-size:11px">' + esc(e.cd || '') + '</span></div>' +
              '<div class="na">' + esc(e.py || '') + (e.rc ? ' · ' + esc(e.rc) : '') + '</div>' +
              '<div class="act">' + esc((e.in || '').slice(0, 48)) + '</div></div>';
          }).join('') + '</div>';
      }).join('') : '<div class="empty">没有找到相关耳穴。</div>';
      $$('.earcard', box).forEach(function (el) {
        el.addEventListener('click', function () {
          var e = ears.filter(function (x) { return x.n === el.getAttribute('data-n'); })[0];
          if (!e) return;
          var html = '<div class="dblock"><h3>标准定位</h3><p>' + esc(e.lo || '—') + '</p></div>' +
            '<div class="dblock"><h3>主治</h3><p>' + esc(e.in || '—') + '</p></div>' +
            '<div class="dblock"><h3>编码 / 分区</h3><p><span class="tag blue">' + esc(e.cd || '') + '</span> <span class="tag jade">' + esc(e.rg || '') + '</span>' + (e.py ? ' <span class="small muted">' + esc(e.py) + '</span>' : '') + '</p></div>' +
            (meta.standard ? '<p class="note">定位依据：' + esc(meta.standardName || '') + '（' + esc(meta.standard) + '）</p>' : '') +
            '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
          NHX.drawer({ title: esc(e.n), sub: '耳穴 · ' + esc(e.rg || ''), body: html });
        });
      });
    }

    box.innerHTML = '<div class="filterbar">' +
      '<div class="filterrow"><div class="field" style="max-width:440px">' + icon('search') +
      '<input type="text" id="earq" placeholder="搜索耳穴名 / 主治，如：失眠 高血压 神门" autocomplete="off" value="' + esc(earQ) + '"></div>' +
      '<span class="res-count" id="earcount"></span></div>' +
      '<div class="filterrow"><span class="lbl">分区</span><div class="chips" id="earrg">' +
      '<span class="chip' + (earRg === '' ? ' on' : '') + '" data-v="">全部</span>' +
      regs.map(function (r) { return '<span class="chip plum' + (earRg === r.name ? ' on' : '') + '" data-v="' + esc(r.name) + '">' + esc(r.name) + '</span>'; }).join('') +
      '</div></div></div>' +
      '<p class="note" style="margin-bottom:12px">依据 ' + esc(meta.standardName || 'GB/T 13734-2008') + '，共 ' + ears.length + ' 个耳穴，按耳廓分区归类。' + (misc.earNote ? ' ' + esc(misc.earNote) : '') + '</p>' +
      '<div id="earlist"></div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

    $$('#earrg .chip', box).forEach(function (c) {
      c.addEventListener('click', function () {
        $$('#earrg .chip', box).forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on'); earRg = c.getAttribute('data-v'); refresh();
      });
    });
    $('#earq', box).addEventListener('input', NHX.debounce(function (e) { earQ = e.target.value; refresh(); }, 140));
    refresh();
  }

  NHX.pages.xue = {
    title: '针灸穴位',
    render: function (view, params) {
      var META = {
        acu: function (d) { return (d.acupoints || []).length + ' 穴'; },
        rx: function (d) { return ((d.acupuncture && d.acupuncture.cats) || []).reduce(function (n, c) { return n + c.e.length; }, 0) + ' 方'; },
        ear: function (d) { return ((d.misc && d.misc.ear) || []).length + ' 穴'; }
      };
      view.innerHTML = '<div class="page-head"><div><h1>针灸穴位 <span class="em">·</span> 经络所过，主治所及</h1>' +
        '<p>出自倪海厦《人纪·针灸》：' + (NHX.D.stats.acupoints || 401) + ' 个穴位、' + (NHX.D.stats.acuRx || 381) + ' 首针灸处方、' + (NHX.D.stats.pen || 29) + ' 组透针法、' + (NHX.D.stats.ear || 50) + ' 个耳穴。按归经与病症分类查询。</p></div>' +
        '<span class="tag jade">' + ((NHX.D.stats.acupoints || 401) + (NHX.D.stats.acuRx || 381)) + ' 条</span></div>' +
        '<div class="src-tabs" id="xtabs"></div><div id="xtabbody"></div>';

      var tabs = [
        { k: 'acu', n: '穴位速查', s: 'acupoints' },
        { k: 'rx', n: '针灸处方', s: 'acupuncture' },
        { k: 'ear', n: '耳穴', s: 'misc' }
      ];
      var tabsBox = $('#xtabs', view), bodyBox = $('#xtabbody', view);

      function drawTabs() {
        tabsBox.innerHTML = tabs.map(function (t) {
          var cnt = NHX.loaded(t.s) ? (t.k === 'acu' ? (NHX.D.acupoints || []).length : t.k === 'ear' ? ((NHX.D.misc || {}).ear || []).length : ((NHX.D.acupuncture || {}).cats || []).reduce(function (n, c) { return n + c.e.length; }, 0)) : '';
          return '<button class="' + (tab === t.k ? 'on' : '') + '" data-k="' + t.k + '">' + esc(t.n) + '<span class="n">' + cnt + '</span></button>';
        }).join('');
        $$('button', tabsBox).forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-k'); renderTab(); }); });
      }
      function renderTab() {
        drawTabs();
        var t = tabs.filter(function (x) { return x.k === tab; })[0];
        bodyBox.innerHTML = '<div class="empty">正在载入…</div>';
        ensure(t.s).then(function () {
          drawTabs();
          if (tab === 'acu') renderAcu(bodyBox);
          else if (tab === 'rx') renderRx(bodyBox);
          else renderEar(bodyBox);
        }).catch(function (e) { bodyBox.innerHTML = '<div class="empty">数据载入失败：' + esc(e.message || e) + '</div>'; });
      }
      if (params && params[0]) { tab = 'acu'; }
      renderTab();
      if (params && params[0]) {
        var nm = decodeURIComponent(params[0]);
        NHX.load('acupoints').then(function () { openAcu(nm); });
      }
    }
  };
})();
