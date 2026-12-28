/* ===== 本草库 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var state = { q: '', cat: '', nature: '', limit: 60 };
  var all = [], cats = [];

  function loadData() {
    if (all.length) return;
    all = NHX.D.herbs || [];
    var cc = {};
    all.forEach(function (h) { if (h.c) cc[h.c] = (cc[h.c] || 0) + 1; });
    cats = Object.keys(cc).map(function (k) { return [k, cc[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function filtered() {
    var q = state.q.trim().toLowerCase();
    return all.filter(function (h) {
      if (state.cat && h.c !== state.cat) return false;
      if (state.nature) {
        var na = h.na || '';
        var tag = state.nature;
        if (tag === '寒凉' && na.indexOf('寒') < 0) return false;
        if (tag === '温热' && na.indexOf('温') < 0 && na.indexOf('热') < 0) return false;
        if (tag === '平' && na.indexOf('平') < 0) return false;
        if (tag === '有毒' && na.indexOf('毒') < 0) return false;
      }
      if (!q) return true;
      var hay = (h.n + ' ' + (h.na || '') + ' ' + (h.a || '') + ' ' + (h.d || '') + ' ' + (h.ct || '')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  NHX.openHerb = function (name) {
    var h = all.filter(function (x) { return x.n === name; })[0];
    if (!h) { NHX.toast('未找到药物：' + name); return; }
    var html = '';
    html += '<div class="dblock"><h3>性味归经</h3><p><b>' + esc(h.n) + '</b>　' + esc(h.na || '—') + (h.me && h.me.length ? '　归经：' + esc(h.me.join('、')) : '') + (h.fl ? '　五味：' + esc(h.fl) : '') +
      '<br><span class="tag jade">' + esc(h.c || '未分类') + '</span></p></div>';
    if (h.a) html += '<div class="dblock"><h3>功用主治</h3><p>' + esc(h.a) + '</p></div>';
    if (h.d) html += '<div class="dblock"><h3>用量用法</h3><p>' + esc(h.d) + '</p></div>';
    if (h.ct) html += '<div class="dblock"><h3>禁忌与注意</h3><div class="quote">' + esc(h.ct) + '</div></div>';
    /* 出现的方剂 */
    var fs = (NHX.D.formulas || []).filter(function (f) { return (f.cp || []).some(function (c) { return c[0] === h.n; }); }).slice(0, 12);
    if (fs.length) {
      html += '<div class="dblock"><h3>含有此药的方剂 <span class="small muted">（' + fs.length + '）</span></h3><div class="link-list">' +
        fs.map(function (f) { return '<span class="chip relf" data-n="' + esc(f.n) + '">' + esc(f.n) + '</span>'; }).join('') + '</div></div>';
    }
    html += '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    NHX.drawer({
      title: esc(h.n), sub: esc(h.na || '') + (h.c ? '　·　' + esc(h.c) : ''), body: html,
      after: function (m) { $$('.relf', m).forEach(function (el) { el.addEventListener('click', function () { if (NHX.openFormula) NHX.openFormula(el.getAttribute('data-n')); }); }); }
    });
  };

  NHX.pages.ben = {
    title: '本草库',
    render: function (view, params) {
      state.q = ''; state.cat = ''; state.nature = ''; state.limit = 60;
      if (all.length) { draw(view, params); return; }
      view.innerHTML = '<div class="empty">正在载入本草数据…</div>';
      NHX.load('herbs', 'misc', 'formulas').then(function () { draw(view, params); })
        .catch(function (e) { view.innerHTML = '<div class="empty">本草数据载入失败：' + esc(e && e.message ? e.message : e) + '</div>'; });
    }
  };

  function draw(view, params) {
      loadData();
      view.innerHTML =
        '<div class="page-head"><div><h1>本草库 <span class="em">·</span> 神农本草经</h1>' +
        '<p>收录 ' + all.length + ' 味药物（已剔除 ' + (NHX.D.misc.herbExcluded || []).join('、') + ' 等争议/濒危药材），出自倪海厦《人纪·神农本草经》讲义。性味、功用、用量与禁忌。</p></div>' +
        '<span class="tag amber">' + all.length + ' 味</span></div>' +
        '<div class="filterbar">' +
          '<div class="filterrow"><div class="field" style="max-width:460px">' + icon('search') +
            '<input type="text" id="bq" placeholder="搜索药名 / 功效 / 性味，如：黄芪 补气 清热" autocomplete="off"></div>' +
            '<span class="res-count" id="bcount"></span></div>' +
          '<div class="filterrow"><span class="lbl">类别</span><div class="chips" id="bcat"></div></div>' +
          '<div class="filterrow"><span class="lbl">药性</span><div class="chips" id="bnat">' +
            '<span class="chip on" data-v="">全部</span><span class="chip" data-v="寒凉">寒凉</span>' +
            '<span class="chip" data-v="温热">温热</span><span class="chip" data-v="平">平</span><span class="chip" data-v="有毒">有毒</span></div></div>' +
        '</div>' +
        '<div class="grid g-auto" id="bgrid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))"></div>' +
        '<div class="more-wrap" id="bmore"></div>' +
        '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

      var catBox = $('#bcat', view);
      catBox.innerHTML = '<span class="chip on" data-v="">全部</span>' + cats.map(function (c) {
        return '<span class="chip amber" data-v="' + esc(c[0]) + '">' + esc(c[0]) + '<span class="n">' + c[1] + '</span></span>';
      }).join('');

      function refresh() {
        var list = filtered();
        $('#bcount', view).textContent = list.length + ' / ' + all.length + ' 味';
        var show = list.slice(0, state.limit);
        $('#bgrid', view).innerHTML = show.length ? show.map(function (h) {
          return '<div class="hcard" data-n="' + esc(h.n) + '"><div class="nm">' + esc(h.n) + '</div>' +
            '<div class="na">' + esc([h.na || '', h.c || ''].filter(Boolean).join(' · ')) + '</div>' +
            '<div class="act">' + esc((h.a || '').slice(0, 60)) + '</div></div>';
        }).join('') : '<div class="empty">没有找到这味药。</div>';
        $$('.hcard', view).forEach(function (c) { c.addEventListener('click', function () { NHX.openHerb(c.getAttribute('data-n')); }); });
        var more = $('#bmore', view);
        if (list.length > state.limit) more.innerHTML = '<button class="btn" id="bmoreBtn">加载更多（还有 ' + (list.length - state.limit) + ' 味）</button>';
        else more.innerHTML = '';
        var mb = $('#bmoreBtn', view); if (mb) mb.addEventListener('click', function () { state.limit += 60; refresh(); });
      }
      $('#bq', view).addEventListener('input', NHX.debounce(function (e) { state.q = e.target.value; state.limit = 60; refresh(); }, 140));
      function bind(box, key) {
        $$('.chip', box).forEach(function (c) {
          c.addEventListener('click', function () {
            $$('.chip', box).forEach(function (x) { x.classList.remove('on'); });
            c.classList.add('on'); state[key] = c.getAttribute('data-v'); state.limit = 60; refresh();
          });
        });
      }
      bind(catBox, 'cat'); bind($('#bnat', view), 'nature');
      refresh();
      if (params && params[0]) NHX.openHerb(params[0]);
  }
})();
