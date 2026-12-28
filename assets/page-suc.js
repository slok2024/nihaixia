/* ===== 心法速查 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;
  var cur = (function () {
    try { return location.hash.split('?')[1] ? (new URLSearchParams(location.hash.split('?')[1]).get('t') || 'liu') : 'liu'; } catch (e) { return 'liu'; }
  })();

  var TABS = [
    { k: 'liu', n: '六经开阖枢' },
    { k: 'six', n: '辨证公式' },
    { k: 'pulses', n: '脉舌速查' },
    { k: 'yanbing', n: '真寒假热' },
    { k: 'hebing', n: '合病并病' },
    { k: 'cold6', n: '感冒六方' },
    { k: 'redlines', n: '红线与心法' },
    { k: 'acu', n: '针灸速查' },
    { k: 'dose', n: '剂量速查' },
    { k: 'exp', n: '临床经验' }
  ];

  function panel(title, sub, inner) {
    return '<div class="card pad" style="margin-bottom:14px"><div class="sec-t" style="margin-top:0">' + esc(title) + (sub ? ' <small>' + esc(sub) + '</small>' : '') + '</div>' + inner + '</div>';
  }
  function tbl(head, rows, cls) {
    return '<div style="overflow-x:auto"><table class="ctbl ' + (cls || '') + '"><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  }

  function build(k) {
    var E = NHX.engine, D = NHX.D;
    if (k === 'liu') {
      return panel('六经开阖枢 · 欲解时', '出自《伤寒论》《黄帝内经》', tbl(
        ['六经', '开阖枢', '位置', '提纲主症', '欲解时', '治法要点'],
        E.liu.map(function (x) {
          return ['<b style="font-family:var(--font-serif);font-size:15px">' + esc(x.k) + '</b>', '<span class="tag ' + esc(x.color || '') + '">' + esc(x.open) + '</span>', esc(x.position), esc(x.major), esc(x.jie), '<b>' + esc(x.treat) + '</b><div class="small muted">' + esc(x.tip || '') + '</div>'];
        }))) +
        panel('欲解时口诀', '', '<p class="md" style="font-size:15px">' + esc('太阳巳至未（9–13点）· 阳明申至戌（15–21点）· 少阳寅至辰（3–9点）· 太阴亥至丑（21–3点）· 少阴子至寅（23–5点）· 厥阴丑至卯（1–7点）') + '</p>');
    }
    if (k === 'six') {
      var md = (D.distilled || {}).six || '';
      return '<div class="reader"><div class="md">' + NHX.md2html(md) + '</div></div>';
    }
    if (k === 'pulses') {
      var p = tbl(['脉象', '主病', '说明'], E.pulses.map(function (x) { return ['<b>' + esc(x[0]) + '</b>', esc(x[1]), esc(x[2])]; }));
      var t = tbl(['舌象', '主病', '说明'], E.tongues.map(function (x) { return ['<b>' + esc(x[0]) + '</b>', esc(x[1]), esc(x[2])]; }));
      var s = '<ol style="padding-left:20px;font-size:13.5px;line-height:2;color:var(--ink-2)">' + E.sevenSteps.map(function (x) { return '<li><b>' + esc(x[0]) + '</b>：' + esc(x[1]) + '</li>'; }).join('') + '</ol>';
      return panel('脉象速查', '浮沉迟数虚实滑涩', p) + panel('舌象速查', '', t) + panel('辨证七步走', '定表里 → 察寒热 → 辨虚实 …', s);
    }
    if (k === 'yanbing') {
      function side(o, cls) {
        return '<div class="bz-step" style="margin:0"><h3><span class="no">' + (cls === 'cold' ? '寒' : '热') + '</span>' + esc(o.title) + '</h3><p class="small muted" style="margin-bottom:10px">' + esc(o.desc) + '</p>' +
          '<table class="ctbl"><tr><th>观察项目</th><th>表现</th></tr>' +
          o.items.map(function (it) { return '<tr><td style="white-space:nowrap"><b>' + esc(it[0]) + '</b></td><td>' + esc(it[1]) + '</td></tr>'; }).join('') + '</table></div>';
      }
      return '<div class="grid g2" style="gap:14px">' + side(E.yanbing.cold, 'cold') + side(E.yanbing.hot, 'hot') + '</div>' +
        '<p class="note" style="margin-top:12px">真寒假热：脉虽浮数按之无力、两颧红而界限分明、渴不欲饮、小便清长——以上八维合参，不可见热治热。</p>';
    }
    if (k === 'hebing') {
      var hb = tbl(['一经', '合病一经', '主方', '辨证要点'], E.hebing.map(function (x) {
        return ['<b>' + esc(x.a) + '</b>', '<b>' + esc(x.b) + '</b>', '<span class="tag red">' + esc(x.f) + '</span>', esc(x.note)];
      }));
      var bj = '<ol style="padding-left:20px;font-size:13.5px;line-height:2.1;color:var(--ink-2)">' + E.bingji19.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      return panel('合病与并病', '《伤寒论》两经同病取方', hb) + panel('病机十九条', '《素问·至真要大论》', bj);
    }
    if (k === 'cold6') {
      return E.cold6.map(function (x) {
        return '<div class="big-formula"><b style="font-family:var(--font-serif);font-size:17px">' + esc(x.n) + '</b>' +
          '<div style="margin-top:6px"><span class="small muted">处方：</span>' + esc(x.d) + '</div>' +
          '<div style="margin-top:4px"><span class="if">对治：</span>' + esc(x.s) + '</div>' +
          '<div class="small muted" style="margin-top:4px">' + esc(x.u) + '</div></div>';
      }).join('') + '<div class="disclaim" style="margin-top:16px">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    }
    if (k === 'redlines') {
      var rl = E.redlines.map(function (x) {
        return '<div class="quote" style="border-left-color:var(--red);background:var(--red-bg);margin-bottom:8px"><b style="color:var(--red)">' + esc(x.t) + '</b><div style="margin-top:3px">' + esc(x.d) + '</div></div>';
      }).join('');
      var rlNote = '<div class="note" style="margin-top:10px;line-height:1.9">程序里的危重提示是<b>关键词初筛</b>，不是完整的急症识别系统；没被提示到也不代表安全。只要症状来得急、程度重、持续不缓解，或你自己心里觉得不对，就请立即就医或拨打 120。</div>';
      var xf = '<ol style="padding-left:20px;font-size:14px;line-height:2.1;color:var(--ink-2)">' + E.xinfa.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      return panel('危重红线 · 立即送医', '这三类情况不要辨证，先送医院', rl + rlNote) + panel('倪师心法二十条', '', xf);
    }
    if (k === 'acu') {
      var a = (D.distilled || {}).acu || '';
      return '<div class="reader"><div class="md">' + NHX.md2html(a) + '</div></div>';
    }
    if (k === 'dose') {
      var d1 = (D.distilled || {}).dose1 || '', d2 = (D.distilled || {}).dose2 || '';
      return '<div class="reader"><div class="md">' + NHX.md2html(d1) + '<hr>' + NHX.md2html(d2) + '</div>' +
        '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div></div>';
    }
    var ex = (D.distilled || {}).exp || '';
    return '<div class="reader"><div class="md">' + NHX.md2html(ex) + '</div>' +
      '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div></div>';
  }

  function need(k) { return (k === 'six' || k === 'acu' || k === 'dose' || k === 'exp') ? ['distilled'] : []; }

  NHX.pages.suc = {
    title: '心法速查',
    render: function (view, params, query) {
      if (query && query.t && TABS.some(function (t) { return t.k === query.t; })) cur = query.t;
      view.innerHTML = '<div class="page-head"><div><h1>心法速查 <span class="em">·</span> 临证一页纸</h1>' +
        '<p>把倪师讲稿里最常用的口诀、公式、红线、脉舌、剂量抽出来，一页看完。{ 六经开阖枢 · 辨证公式 · 脉舌 · 真寒假热 · 合病并病 · 感冒六方 · 红线心法 · 针灸 · 剂量 · 经验 }</p></div>' +
        '<span class="tag jade">10 组速查</span></div>' +
        '<div class="src-tabs" id="sucTabs"></div><div id="sucBody"><div class="empty">正在载入…</div></div>';

      var tabsBox = $('#sucTabs', view), bodyBox = $('#sucBody', view);
      tabsBox.innerHTML = TABS.map(function (t) { return '<button class="' + (cur === t.k ? 'on' : '') + '" data-k="' + t.k + '">' + esc(t.n) + '</button>'; }).join('');
      $$('button', tabsBox).forEach(function (b) { b.addEventListener('click', function () { cur = b.getAttribute('data-k'); draw(); }); });

      function draw() {
        $$('button', tabsBox).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === cur); });
        var k = cur;
        bodyBox.innerHTML = '<div class="empty">正在载入…</div>';
        var nd = need(k);
        var loadP = nd.length ? NHX.load.apply(null, nd) : Promise.resolve();
        loadP.then(function () { bodyBox.innerHTML = build(k); }).catch(function (e) {
          bodyBox.innerHTML = '<div class="empty">载入失败：' + esc(e.message || e) + '</div>';
        });
      }
      draw();
    }
  };
})();
