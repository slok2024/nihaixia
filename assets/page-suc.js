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
    { k: 'fsl', n: '分水岭问诊' },
    { k: 'fpat', n: '方证对照' },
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
    if (k === 'fsl') {
      var f = D.fenshui || {};
      var fs = E.fenShui(), tp = E.fslTopic(), sc = E.sixChan(), tm = E.termMap(), bg = E.beginnerQ();
      if (!fs.length) return '<div class="empty">分水岭数据未载入</div>';
      var h1 = '<div class="note" style="margin-bottom:10px;line-height:1.9">' + esc(f.note || '') + '</div>' +
        tbl(['主诉', '先问这一句', '分水岭去向'],
          fs.map(function (x) { return ['<b>' + esc(x.s) + '</b>', esc(x.q), '<span class="tag jade">' + esc(x.m) + '</span>']; })) +
        '<div class="nohit-tip" style="margin-top:10px">' + esc((f.boundary || '')) + '</div>';
      var h2 = tp.length ? tp.map(function (t, i) {
        var risk = (t.risk || []).length ? '<div class="fsl-risk">⚠️ ' + esc(t.risk.join(' ')) + '</div>' : '';
        return '<div class="big-formula">' +
          '<b style="font-family:var(--font-serif);font-size:16px">' + (i + 1) + '. ' + esc(t.t) + '</b>' +
          (t.ask && t.ask.length ? '<div style="margin-top:6px"><span class="fsl-k">必须问</span>' + t.ask.map(function (x) { return '<span class="fsl-i">' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
          (t.rule && t.rule.length ? '<div style="margin-top:4px"><span class="fsl-k">课程辨法</span>' + t.rule.map(function (x) { return '<div class="small" style="color:var(--ink-2);line-height:1.85">· ' + esc(x) + '</div>'; }).join('') + '</div>' : '') +
          (t.avoid && t.avoid.length ? '<div style="margin-top:4px"><span class="fsl-k">禁忌</span>' + t.avoid.map(function (x) { return '<div class="small" style="color:var(--amber);line-height:1.85">· ' + esc(x) + '</div>'; }).join('') + '</div>' : '') +
          risk + '</div>';
      }).join('') : '';
      var h3 = sc.length ? sc.map(function (x) {
        return '<div class="big-formula">' +
          '<b style="font-family:var(--font-serif);font-size:17px">' + esc(x.k) + '</b> <span class="tag line">' + esc(x.pos) + '</span>' +
          '<div class="small" style="margin-top:5px"><b>提纲</b>：' + esc(x.major) + '</div>' +
          '<div class="small" style="margin-top:3px"><b>主方</b>：' + esc(x.fd) + '</div>' +
          '<div class="small" style="margin-top:3px"><b>禁忌</b>：' + esc(x.avoid) + '</div>' +
          (x.grab && x.grab.length ? '<div style="margin-top:5px"><span class="fsl-k">核心抓手</span>' + x.grab.map(function (g) { return '<div class="small" style="color:var(--ink-2);line-height:1.85">· ' + esc(g) + '</div>'; }).join('') + '</div>' : '') +
          (x.idea && x.idea.length ? '<div style="margin-top:5px"><span class="fsl-k">倪师心法</span>' + x.idea.map(function (g) { return '<div class="small" style="color:var(--ink-2);line-height:1.85">· ' + esc(g) + '</div>'; }).join('') + '</div>' : '') +
          (x.ask && x.ask.length ? '<div style="margin-top:5px"><span class="fsl-k">必须追问</span><div class="small" style="color:var(--ink-2);line-height:1.85">' + x.ask.map(function (g) { return '· ' + esc(g); }).join('<br>') + '</div></div>' : '') +
          ((x.risk && x.risk.length) ? '<div class="fsl-risk">⚠️ ' + esc(x.risk.join(' ')) + '</div>' : '') +
          '</div>';
      }).join('') : '';
      var h4 = bg.length ? tbl(['你说的白话说', '医生会先问', '最可能的方向'],
          bg.map(function (b) { return ['<b>' + esc(b[0]) + '</b>', esc(b[1]), '<span class="tag jade">' + esc(b[2]) + '</span>']; })) : '';
      var h5 = Object.keys(tm).length ? '<div class="fsl-terms">' + Object.keys(tm).map(function (t) {
        return '<div class="fsl-term"><b>' + esc(t) + '</b>' + esc(tm[t]) + '</div>';
      }).join('') + '</div>' : '';
      return panel('分水岭问诊 · 主诉 → 先问一句', '12 组 · 一开口就能分到哪一经', h1) +
        panel('十张主题卡 · 必须问 / 课程辨法 / 禁忌 / 高风险', '', h2) +
        panel('六经核心抓手', '每经一页', h3) +
        panel('白话问法对照', '17 条常见说法 → 医生会先问什么', h4) +
        panel('术语翻译', '', h5) +
        '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
    }
    if (k === 'fpat') {
      var fp = D.fpat || {};
      var gs = E.formulaPat();
      if (!gs.length) return '<div class="empty">方证对照数据未载入</div>';
      var body = '<div class="note" style="margin-bottom:10px;line-height:1.9">' + esc(fp.note || '') + '</div>' +
        gs.map(function (g) {
          return panel(g.g, g.rows.length + ' 方', tbl(['方剂', '课程方证', '鉴别点', '课次'],
            g.rows.map(function (r) {
              return ['<b>' + esc(r[0]) + '</b>', esc(r[1]), '<span class="small">' + esc(r[2]) + '</span>', '<span class="tag line">' + esc(r[3]) + '</span>'];
            })));
        }).join('');
      var hr = E.highRiskF().map(function (x) {
        return '<div class="big-formula"><b style="color:var(--red);font-family:var(--font-serif)">' + esc(x.t) + '</b>' +
          '<div style="margin-top:5px">' + (x.items || []).map(function (n) { return '<span class="tag red">' + esc(n) + '</span>'; }).join(' ') + '</div>' +
          '<div class="small muted" style="margin-top:5px">' + esc(x.note || '') + '</div></div>';
      }).join('');
      return body +
        panel('高风险方剂提示', '遇到以下方名或病机，必须加重安全提示', hr) +
        '<div class="quote" style="border-left-color:var(--red);background:var(--red-bg)"><b style="color:var(--red)">标准安全句</b><div style="margin-top:5px">' + esc(fp.safe || '') + '</div></div>' +
        '<div class="disclaim" style="margin-top:14px">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';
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

  function need(k) {
    if (k === 'fsl') return ['fenshui'];
    if (k === 'fpat') return ['fpat'];
    return (k === 'six' || k === 'acu' || k === 'dose' || k === 'exp') ? ['distilled'] : [];
  }

  NHX.pages.suc = {
    title: '心法速查',
    render: function (view, params, query) {
      if (query && query.t && TABS.some(function (t) { return t.k === query.t; })) cur = query.t;
      view.innerHTML = '<div class="page-head"><div><h1>心法速查 <span class="em">·</span> 临证一页纸</h1>' +
        '<p>把倪师讲稿里最常用的口诀、公式、红线、脉舌、剂量抽出来，一页看完。{ 六经开阖枢 · 辨证公式 · 分水岭问诊 · 方证对照 · 脉舌 · 真寒假热 · 合病并病 · 感冒六方 · 红线心法 · 针灸 · 剂量 · 经验 }</p></div>' +
        '<span class="tag jade">12 组速查</span></div>' +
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
