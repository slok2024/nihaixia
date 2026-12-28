/* ===== 经方库 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var state = { q: '', mer: '', cat: '', sort: 'default', limit: 48 };
  var all = [], cats = [], mers = [];

  function loadData() {
    if (all.length) return;
    all = NHX.D.formulas || [];
    var mc = {}, cc = {};
    all.forEach(function (f) {
      String(f.m || '').split('/').forEach(function (m) { m = m.trim(); if (m) mc[m] = (mc[m] || 0) + 1; });
      if (f.c) cc[f.c] = (cc[f.c] || 0) + 1;
    });
    mers = Object.keys(mc).map(function (k) { return [k, mc[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    cats = Object.keys(cc).map(function (k) { return [k, cc[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var out = all.filter(function (f) {
      if (state.mer && String(f.m || '').split('/').map(function (x) { return x.trim(); }).indexOf(state.mer) < 0) return false;
      if (state.cat && f.c !== state.cat) return false;
      if (!q) return true;
      var hay = (f.n + ' ' + (f.al || []).join(' ') + ' ' + (f.kw || []).join(' ') + ' ' + (f.ind || '') + ' ' + (f.cp || []).map(function (c) { return c[0]; }).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    if (state.sort === 'name') out.sort(function (a, b) { return a.n.localeCompare(b.n, 'zh'); });
    else if (state.sort === 'cat') out.sort(function (a, b) { return (a.c || '').localeCompare(b.c || '', 'zh') || a.n.localeCompare(b.n, 'zh'); });
    else if (state.sort === 'len') out.sort(function (a, b) { return (b.cp || []).length - (a.cp || []).length; });
    return out;
  }

  /* 方剂详情抽屉（全局可用） */
  NHX.openFormula = function (name, opts) {
    opts = opts || {};
    var list = NHX.D.formulas || [];
    var f = list.filter(function (x) { return x.n === name; })[0] ||
      list.filter(function (x) { return (x.al || []).indexOf(name) >= 0; })[0];
    if (!f) { NHX.toast('未找到方剂：' + name); return; }
    var cl = f.cl || {};
    var sh = cl.s || [], jg = cl.j || [];
    var html = '';

    html += '<div class="dblock"><h3>组成</h3><table class="ctbl"><tr><th>药物</th><th>原方剂量</th><th>作用</th><th>临床参考</th></tr>' +
      (f.cp || []).map(function (c) {
        return '<tr><td><b>' + esc(c[0]) + '</b></td><td>' + esc(c[1] || '—') + '</td><td>' + esc(c[2] || '') + '</td><td class="cl">' + esc(c[3] || '') + '</td></tr>';
      }).join('') + '</table></div>';

    if (f.dose && (f.dose.c || f.dose.o || f.dose.n)) {
      html += '<div class="dblock"><h3>临床剂量参考</h3>';
      if (f.dose.c) html += '<div class="quote" style="margin-bottom:6px"><b>临床行：</b>' + esc(f.dose.c) + '</div>';
      if (f.dose.o) html += '<div class="quote" style="margin-bottom:6px"><b>原方：</b>' + esc(f.dose.o) + '</div>';
      if (f.dose.n) html += '<p class="small"><b>煎服：</b>' + esc(f.dose.n) + '</p>';
      html += '<p class="note" style="margin-top:6px">剂量摘自《经方临床剂量速查》整理，仅作学习参考，不可自行照方服用。</p></div>';
    } else if (f.dos) {
      html += '<div class="dblock"><h3>煎服法</h3><p>' + esc(f.dos) + '</p></div>';
    }
    if (f.ind) html += '<div class="dblock"><h3>主治</h3><p>' + esc(f.ind) + '</p></div>';
    if (f.ctr) html += '<div class="dblock"><h3>禁忌</h3><div class="quote">' + esc(f.ctr) + '</div></div>';
    if (f.exp) html += '<div class="dblock"><h3>方解 · 倪师说</h3><p>' + esc(f.exp) + '</p></div>';

    /* 条文 */
    if (sh.length || jg.length) {
      html += '<div class="dblock"><h3>原文条文</h3>';
      sh.forEach(function (s) {
        html += '<div class="clause"><span class="src">伤寒论 ' + s[0] + '条</span><span class="no">伤寒 ' + s[0] + '</span>' + esc(stripNo(s[1])) + '</div>';
      });
      jg.forEach(function (s) {
        html += '<div class="clause"><span class="src">金匮要略</span><span class="no">金匮</span>' + esc(s[1]) + '</div>';
      });
      html += '</div>';
    }
    if (cl.bc) html += '<div class="dblock"><h3>《神农本草经》相关</h3><p class="small muted">本草讲义中提及 ' + cl.bc + ' 条（见「经典条文 · 本草」检索「' + esc(f.n) + '」）</p></div>';
    if (cl.zj) html += '<div class="dblock"><h3>《针灸》讲义相关</h3><p class="small muted">针灸讲义中提及 ' + cl.zj + ' 条。</p></div>';

    /* 关键词 → 医案反查 */
    var cases = [];
    var need = [f.n].concat(f.al || []);
    need.forEach(function (nm) {
      (NHX.D.cases || []).forEach(function (c) {
        if (cases.length >= 5) return;
        if (cases.some(function (x) { return x.c === c; })) return;
        if ((c.f || '').indexOf(nm) >= 0 || (c.zf || '').indexOf(nm) >= 0) cases.push({ c: c });
      });
    });
    if (cases.length) {
      html += '<div class="dblock"><h3>相关医案</h3>' + cases.map(function (x) {
        return '<div class="mini-case" data-no="' + esc(x.c.n) + '"><div class="t">#' + esc(x.c.n) + ' · ' + esc(x.c.dx) + '</div><div class="m">' + esc((x.c.f || '').slice(0, 60)) + '</div></div>';
      }).join('') + '</div>';
    }

    /* 关联方 */
    var rel = all.filter(function (x) { return x.n !== f.n && x.c === f.c; }).slice(0, 6);
    if (rel.length) {
      html += '<div class="dblock"><h3>同类方剂</h3><div class="link-list">' + rel.map(function (x) {
        return '<span class="chip relf" data-n="' + esc(x.n) + '">' + esc(x.n) + '</span>';
      }).join('') + '</div></div>';
    }
    html += '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

    NHX.drawer({
      title: esc(f.n), sub: [f.m ? '六经：' + esc(f.m) : '', f.c ? '类别：' + esc(f.c) : '', (f.al && f.al.length) ? '别名：' + esc(f.al.join(' / ')) : ''].filter(Boolean).join('　·　'),
      body: html,
      after: function (m) {
        $$('.relf', m).forEach(function (el) { el.addEventListener('click', function () { NHX.openFormula(el.getAttribute('data-n')); }); });
        $$('.mini-case', m).forEach(function (el) {
          el.addEventListener('click', function () { NHX.closeDrawer(); NHX.go('#/an?no=' + encodeURIComponent(el.getAttribute('data-no'))); });
        });
      }
    });
  };

  function stripNo(s) { return String(s || '').replace(/^[一二三四五六七八九十百千零〇]+、/, ''); }

  NHX.pages.fang = {
    title: '经方库',
    render: function (view, params) {
      state.q = ''; state.mer = ''; state.cat = ''; state.sort = 'default'; state.limit = 48;
      if (all.length) { draw(view, params); return; }
      view.innerHTML = '<div class="empty">正在载入经方数据…</div>';
      NHX.load('formulas', 'cases').then(function () { draw(view, params); })
        .catch(function (e) { view.innerHTML = '<div class="empty">经方数据载入失败：' + esc(e && e.message ? e.message : e) + '</div>'; });
    }
  };

  function draw(view, params) {
      loadData();

      view.innerHTML =
        '<div class="page-head"><div><h1>经方库 <span class="em">·</span> 一病一方，方证相应</h1>' +
        '<p>共 ' + all.length + ' 首，含《伤寒论》《金匮要略》原方与倪师经验方。按六经归属、剂型类别筛选，点开可看组成、剂量、原文条文与相关医案。</p></div>' +
        '<span class="tag red">' + all.length + ' 方</span></div>' +

        '<div class="filterbar">' +
          '<div class="filterrow"><div class="field" style="max-width:460px">' + icon('search') +
            '<input type="text" id="fq" placeholder="搜索方名 / 别名 / 药物 / 主治关键词，如：桂枝 失眠 柴胡" autocomplete="off"></div>' +
            '<span class="res-count" id="fcount"></span></div>' +
          '<div class="filterrow"><span class="lbl">六经</span><div class="chips" id="fmer"></div></div>' +
          '<div class="filterrow"><span class="lbl">类别</span><div class="chips" id="fcat"></div></div>' +
          '<div class="filterrow"><span class="lbl">排序</span><div class="chips" id="fsort">' +
            '<span class="chip on" data-v="default">默认</span><span class="chip" data-v="name">按方名</span>' +
            '<span class="chip" data-v="cat">按类别</span><span class="chip" data-v="len">按药味数</span></div></div>' +
        '</div>' +
        '<div class="grid g-auto" id="fgrid"></div>' +
        '<div class="more-wrap" id="fmore"></div>';

      var merBox = $('#fmer', view), catBox = $('#fcat', view);
      merBox.innerHTML = '<span class="chip on" data-v="">全部</span>' + mers.map(function (m) {
        return '<span class="chip blue" data-v="' + esc(m[0]) + '">' + esc(m[0]) + '<span class="n">' + m[1] + '</span></span>';
      }).join('');
      catBox.innerHTML = '<span class="chip on" data-v="">全部</span>' + cats.map(function (c) {
        return '<span class="chip jade" data-v="' + esc(c[0]) + '">' + esc(c[0]) + '<span class="n">' + c[1] + '</span></span>';
      }).join('');

      function refresh() {
        var list = filtered();
        $('#fcount', view).textContent = list.length + ' / ' + all.length + ' 首';
        var show = list.slice(0, state.limit);
        $('#fgrid', view).innerHTML = show.length ? show.map(function (f) {
          return '<div class="fcard" data-n="' + esc(f.n) + '">' +
            '<div class="corner">' + (f.cp ? f.cp.length : 0) + ' 味</div>' +
            '<div class="top"><div class="nm">' + esc(f.n) + '</div></div>' +
            (f.al && f.al.length ? '<div class="al">' + esc(f.al.join(' · ')) + '</div>' : '') +
            '<div class="desc">' + esc((f.ind || f.exp || '').slice(0, 78)) + '</div>' +
            '<div class="foot">' + (f.m ? '<span class="tag red">' + esc(f.m) + '</span>' : '') + (f.c ? '<span class="tag">' + esc(f.c) + '</span>' : '') +
            (f.dose ? '<span class="tag jade">有临床剂量</span>' : '') + '</div></div>';
        }).join('') : '<div class="empty">没有符合条件的方剂，换个关键词试试。</div>';
        $$('.fcard', view).forEach(function (c) { c.addEventListener('click', function () { NHX.openFormula(c.getAttribute('data-n')); }); });
        var more = $('#fmore', view);
        if (list.length > state.limit) more.innerHTML = '<button class="btn" id="fmoreBtn">加载更多（还有 ' + (list.length - state.limit) + ' 首）</button>';
        else more.innerHTML = '';
        var mb = $('#fmoreBtn', view); if (mb) mb.addEventListener('click', function () { state.limit += 48; refresh(); });
      }

      $('#fq', view).addEventListener('input', NHX.debounce(function (e) { state.q = e.target.value; state.limit = 48; refresh(); }, 140));
      function bindChips(box, key) {
        $$('.chip', box).forEach(function (c) {
          c.addEventListener('click', function () {
            $$('.chip', box).forEach(function (x) { x.classList.remove('on'); });
            c.classList.add('on'); state[key] = c.getAttribute('data-v'); state.limit = 48; refresh();
          });
        });
      }
      bindChips(merBox, 'mer'); bindChips(catBox, 'cat'); bindChips($('#fsort', view), 'sort');

      refresh();
      if (params && params[0]) NHX.openFormula(params[0]);
  }
})();
