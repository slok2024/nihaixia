/* ===== 讲义全集 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var curId = '', bookQ = '';
  var BOOKS = [
    { grp: '伤寒论', key: 'm_shanghan', load: 'm_shanghan', title: '伤寒论讲义',
      ids: ['01', '02', '13'] },
    { grp: '金匮要略', key: 'm_jingui', load: 'm_jingui', title: '金匮要略讲义', ids: ['04', '05'] },
    { grp: '黄帝内经', key: 'm_neijing', load: 'm_neijing', title: '黄帝内经讲义', ids: ['08'] },
    { grp: '针灸与本草', key: 'm_zhenjiu', load: 'm_zhenjiu', title: '针灸与本草讲义', ids: ['09', '04b'] },
    { grp: '演讲与心法', key: 'm_talks', load: 'm_talks', title: '演讲与心法', ids: ['06', '07', '10', '11', '12', '14'] },
    { grp: '重症专辑', key: 'critical', load: 'critical', title: '重症专辑（七大重病）', ids: ['0', '1', '2', '3', '4', '5', '6'] }
  ];
  var loaded = {};

  function loadAll() {
    var keys = ['m_shanghan', 'm_jingui', 'm_neijing', 'm_zhenjiu', 'm_talks', 'critical'].filter(function (k) { return !loaded[k]; });
    if (!keys.length) return Promise.resolve();
    return NHX.load.apply(null, keys).then(function () { keys.forEach(function (k) { loaded[k] = 1; }); });
  }

  function flatList() {
    var out = [];
    BOOKS.forEach(function (b) {
      var arr = NHX.D[b.key] || [];
      b.ids.forEach(function (id) {
        var it = null;
        if (b.key === 'critical') it = arr[parseInt(id, 10)];
        else it = arr.filter(function (x) { return String(x.id) === id; })[0];
        if (!it) return;
        out.push({ id: b.key + ':' + id, bookKey: b.key, rawId: id, grp: b.grp, title: it.t || (it.f || '').replace(/\.md$/, ''), md: it.md || '', idx: it });
      });
    });
    return out;
  }

  function cleanMd(md) {
    return String(md || '')
      .replace(/^.*?(?:倪海厦《人纪·[^》]+》讲稿（书面整理）·\s*传统文化参考，非医疗建议).*?\n?/g, '')
      .replace(/^.*?(?:源文(?:整理|未及)[^\n]*)\n?/g, '');
  }

  function renderOne(flat, id) {
    var b = flat.filter(function (x) { return x.id === id; })[0] || flat[0];
    if (!b) return;
    curId = b.id;
    var reader = $('#bookReader');
    if (!reader) return;
    var mdHtml = NHX.md2html(cleanMd(b.md));
    var toc = [];
    var rx = /<h([23])[^>]*>([\s\S]*?)<\/h\1>/g, mm;
    var n = 0;
    mdHtml = mdHtml.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, function (s, lv, inner) {
      n++; var aid = 'bh-' + n; var text = inner.replace(/<[^>]+>/g, '');
      toc.push({ id: aid, t: text, lv: lv }); return '<h' + lv + ' id="' + aid + '">' + inner + '</h' + lv + '>';
    });
    var pct = n ? '共 ' + n + ' 节' : '';
    reader.innerHTML =
      '<div class="r-title">' + esc(b.title) + '</div>' +
      '<div class="r-sub">' + esc(b.grp) + '　·　' + esc(pct) + '　·　约 ' + Math.max(1, Math.round(b.md.length / 500)) + ' 分钟读完　·　<a href="javascript:void(0)" id="bookCopy" style="color:var(--ink-3)">复制全文</a></div>' +
      (toc.length > 2 ? '<details class="book-toc"><summary>本讲目录（' + toc.length + ' 节）</summary><div class="book-toc-list">' +
        toc.map(function (t) { return '<a data-a="' + t.id + '" class="lv' + t.lv + '">' + esc(t.t) + '</a>'; }).join('') + '</div></details>' : '') +
      '<div class="md" id="bookMd">' + mdHtml + '</div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    reader.scrollTop = 0;
    var main = $('#main'); if (main) main.scrollTop = 0;

    $$('.book-toc-list a', reader).forEach(function (a) {
      a.addEventListener('click', function () {
        var el = $('#bookMd #' + a.getAttribute('data-a'), reader);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    var cp = $('#bookCopy', reader);
    if (cp) cp.addEventListener('click', function () {
      var full = cleanMd(b.md);
      NHX.copy(full);
      if (full.length > 20000) NHX.toast('已复制全文共 ' + full.length.toLocaleString() + ' 字');
    });

    /* 导航高亮 */
    $$('.book-nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-id') === curId); });
  }

  NHX.pages.book = {
    title: '讲义全集',
    render: function (view, params) {
      var wantId = params && params[0] ? String(params[0]) : '';
      view.innerHTML = '<div class="page-head"><div><h1>讲义全集 <span class="em">·</span> 倪海厦人纪原典</h1>' +
        '<p>伤寒论、金匮要略、黄帝内经、针灸、神农本草经、演讲心法与重症专辑，共约 150 万字讲义全文。左侧目录，右侧精读；支持目录锚点。</p></div>' +
        '<span class="tag plum">约 150 万字</span></div>' +
        '<div class="book-layout"><aside class="book-nav" id="bookNav"><div class="empty">载入中…</div></aside><div class="reader" id="bookReader"><div class="empty">载入中…</div></div></div>';

      var nav = $('#bookNav', view);
      loadAll().then(function () {
        var flat = flatList();
        if (wantId) curId = wantId; else if (!curId) curId = flat.length ? flat[0].id : '';

        nav.innerHTML = BOOKS.map(function (b) {
          var items = flat.filter(function (f) { return f.bookKey === b.key; });
          if (!items.length) return '';
          return '<div class="grp">' + esc(b.grp) + ' <span class="cn">' + items.length + '</span></div>' +
            items.map(function (f) { return '<a data-id="' + esc(f.id) + '">' + esc(f.title) + '</a>'; }).join('');
        }).join('');
        $$('a[data-id]', nav).forEach(function (a) {
          a.addEventListener('click', function () { renderOne(flat, a.getAttribute('data-id')); });
        });

        renderOne(flat, curId);
      }).catch(function (e) {
        nav.innerHTML = '<div class="empty">载入失败</div>';
        $('#bookReader', view).innerHTML = '<div class="empty">讲义载入失败：' + esc(e.message || e) + '</div>';
      });
    }
  };
})();
