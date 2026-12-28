/* ===== 经典条文 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var SRC = [
    { k: 'shanghan', d: 'c_shanghan', n: '伤寒论', sub: '宋本 · 倪海厦逐条解读', tag: 'red' },
    { k: 'jingui', d: 'c_jingui', n: '金匮要略', sub: '杂病部分 · 倪师讲义', tag: 'amber' },
    { k: 'neijing', d: 'c_neijing', n: '黄帝内经', sub: '人纪讲义', tag: 'jade' },
    { k: 'bencao', d: 'c_bencao', n: '神农本草经', sub: '人纪讲义', tag: 'jade' },
    { k: 'zhenjiu', d: 'c_zhenjiu', n: '针灸讲义', sub: '人纪·针灸', tag: 'blue' },
    { k: 'guji', d: 'c_guji', n: '针灸古籍', sub: '《针灸大成》等', tag: 'plum' }
  ];
  var cur = 'shanghan', q = '', limit = 60, openIdx = -1;

  function srcMeta(k) { return SRC.filter(function (s) { return s.k === k; })[0]; }
  function dataOf(k) { return NHX.D[srcMeta(k).d] || []; }

  /* 去掉条目前面的中文序号（一、二、…）仅用于净化显示；编号用 no 字段 */
  function cleanTitle(t) {
    return String(t || '').replace(/^[一二三四五六七八九十百千零〇]+、\s*/, '');
  }

  function openClause(k, i) {
    var m = srcMeta(k), arr = dataOf(k), it = arr[i];
    if (!it) return;
    var html = '<div class="md">' + NHX.md2html(it.x || '') + '</div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    NHX.drawer({
      title: esc(it.t || '条文'), sub: esc(m.n) + (it.no !== undefined ? '　·　第 ' + esc(it.no) + ' 条' : '') + '　·　' + esc(m.sub),
      body: html
    });
  }

  NHX.openClause = openClause;

  NHX.pages.jing = {
    title: '经典条文',
    render: function (view, params, query) {
      q = (query && query.q) ? decodeURIComponent(query.q) : '';
      cur = (query && query.src) ? query.src : 'shanghan';
      if (!srcMeta(cur)) cur = 'shanghan';
      limit = 60; openIdx = -1;

      view.innerHTML = '<div class="page-head"><div><h1>经典条文 <span class="em">·</span> 原文与倪师解读</h1>' +
        '<p>《伤寒论》《金匮要略》《黄帝内经》《神农本草经》《针灸》讲义与古籍，共 ' + (NHX.D.stats.classics || 1728) + ' 条。原文与倪海厦讲义解读同屏，点开可展开全文。</p></div>' +
        '<span class="tag red">' + (NHX.D.stats.classics || 0) + ' 条</span></div>' +
        '<div class="src-tabs" id="jtabs"></div>' +
        '<div class="filterbar"><div class="filterrow"><div class="field" style="max-width:520px">' + icon('search') +
        '<input type="text" id="jq" placeholder="在当前经典中搜索，如：桂枝 小柴胡 汗出 半夏" autocomplete="off" value="' + esc(q) + '"></div>' +
        '<span class="res-count" id="jcount"></span></div></div>' +
        '<div id="jlist"></div><div class="more-wrap" id="jmore"></div>' +
        '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

      var tabsBox = $('#jtabs', view), listBox = $('#jlist', view), moreBox = $('#jmore', view);

      function drawTabs() {
        tabsBox.innerHTML = SRC.map(function (s) {
          return '<button class="' + (cur === s.k ? 'on' : '') + '" data-k="' + s.k + '">' + esc(s.n) +
            '<span class="n">' + (NHX.loaded(s.d) ? (NHX.D[s.d] || []).length : '') + '</span></button>';
        }).join('');
        $$('button', tabsBox).forEach(function (b) {
          b.addEventListener('click', function () {
            cur = b.getAttribute('data-k'); q = ''; limit = 60; openIdx = -1;
            $('#jq', view).value = '';
            loadCur();
          });
        });
      }

      function refresh() {
        var arr = dataOf(cur);
        var qq = q.trim().toLowerCase();
        var rows = [];
        arr.forEach(function (it, i) {
          if (!qq || ((it.t || '') + ' ' + (it.x || '')).toLowerCase().indexOf(qq) >= 0) rows.push({ it: it, i: i });
        });
        $('#jcount', view).textContent = rows.length + ' / ' + arr.length + ' 条';
        var show = rows.slice(0, limit);
        listBox.innerHTML = show.length ? show.map(function (r) {
          var it = r.it;
          var hasNo = it.no !== undefined;
          var noTxt = hasNo ? '第 ' + it.no + ' 条' : '';
          return '<div class="tiaowen' + (openIdx === r.i ? ' open' : '') + '" data-i="' + r.i + '">' +
            '<div class="t">' + (hasNo ? '<span class="no">' + esc(String(it.no)) + '</span>' : '') + esc(hasNo ? cleanTitle(it.t) : it.t) + '</div>' +
            '<div class="x">' + esc((it.x || '').replace(/\n+/g, ' ').slice(0, 180)) + '</div>' +
            '</div>';
        }).join('') : '<div class="empty">没有找到包含「' + esc(q) + '」的条文。</div>';

        $$('.tiaowen', listBox).forEach(function (el) {
          el.addEventListener('click', function () {
            var i = +el.getAttribute('data-i');
            if (openIdx === i) { openIdx = -1; el.classList.remove('open'); return; }
            /* 展开正文（md 渲染）；再次点击该条 → 打开抽屉 */
            openIdx = i;
            el.classList.add('open');
            var it = arr[i];
            var xEl = $('.x', el);
            if (xEl) xEl.innerHTML = NHX.md2html(it.x || '');
            /* 长按/双击进抽屉：加一个“全文”按钮 */
            if (!$('.btn', el)) {
              var b = document.createElement('button');
              b.className = 'btn xs'; b.style.marginTop = '8px'; b.textContent = '查看全文';
              b.addEventListener('click', function (ev) { ev.stopPropagation(); openClause(cur, i); });
              el.appendChild(b);
            }
          });
        });

        if (rows.length > limit) moreBox.innerHTML = '<button class="btn" id="jmoreBtn">加载更多（还有 ' + (rows.length - limit) + ' 条）</button>';
        else moreBox.innerHTML = '';
        var mb = $('#jmoreBtn', view);
        if (mb) mb.addEventListener('click', function () { limit += 60; refresh(); });
      }

      function loadCur() {
        drawTabs();
        listBox.innerHTML = '<div class="empty">正在载入经典…</div>';
        var m = srcMeta(cur);
        NHX.load(m.d).then(function () {
          drawTabs();
          refresh();
        }).catch(function (e) {
          listBox.innerHTML = '<div class="empty">载入失败：' + esc(e.message || e) + '</div>';
        });
      }

      $('#jq', view).addEventListener('input', NHX.debounce(function (e) {
        q = e.target.value; limit = 60; openIdx = -1; refresh();
      }, 160));

      loadCur();
    }
  };
})();
