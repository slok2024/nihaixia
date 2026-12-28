/* ===== 首页 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;

  var QUOTES = [
    ['人身之阳气，犹如天与太阳。阳气者，若天与日，失其所则折寿而不彰。', '《黄帝内经》'],
    ['百病风之始——所有病刚开始都是风引起的。', '倪海厦'],
    ['阳明无死证——病进入阳明就停住，不会再传。', '倪海厦'],
    ['有表证时绝对不可攻里——先解表再攻里。', '倪海厦'],
    ['但见一证便是，不必悉具。', '张仲景《伤寒论》'],
    ['阴不足不用滋阴，要壮阳——阳一壮就把阴拉起来了。', '倪海厦'],
    ['有汗不可用麻黄，无汗不可用桂枝——太阳病用药铁律。', '倪海厦'],
    ['上工治未病——有症状就动手，不等病名确立。', '倪海厦'],
    ['病痰饮者，当以温药和之。', '张仲景《金匮要略》'],
    ['同症同治，不受病名限制——中医不立病名，只看症。', '倪海厦']
  ];

  NHX.pages.home = {
    title: '首页',
    render: function (view) {
      var s = NHX.D.stats || {};
      var q = QUOTES[(new Date().getDate() + new Date().getMonth()) % QUOTES.length];
      view.innerHTML =
        '<section class="hero">' +
          '<div class="kicker"><i></i>倪海厦 · 人纪经方体系 · 纯本地离线知识库</div>' +
          '<h1>观其脉证，<em>随证治之</em>。</h1>' +
          '<p class="lead">以倪海厦先生的六经辨证体系为纲，把《伤寒论》《金匮要略》《黄帝内经》《神农本草经》《针灸》与临床医案装进一台可以随手翻阅的案头书。有症状，勾一勾；有疑问，问一问。</p>' +
          '<div class="hero-actions">' +
            '<a class="btn pri" href="#/bianzheng">' + icon('pulse') + '开始六经辨证</a>' +
            '<a class="btn" href="#/ask">' + icon('chat') + '向倪师提问</a>' +
            '<a class="btn ghost" href="#/suc">' + icon('layers') + '心法速查</a>' +
          '</div>' +
          '<div class="hero-stats">' +
            '<div><b>' + (s.formulas || 0) + '</b><span>经方</span></div>' +
            '<div><b>' + (s.herbs || 0) + '</b><span>本草</span></div>' +
            '<div><b>' + (s.acupoints || 0) + '</b><span>穴位</span></div>' +
            '<div><b>' + (s.cases || 0) + '</b><span>医案</span></div>' +
            '<div><b>' + (s.classics || 0) + '</b><span>经典条文</span></div>' +
            '<div><b>' + (s.yian || 0) + '</b><span>全文医案</span></div>' +
          '</div>' +
        '</section>' +

        '<div class="sec-t">核心工具<small>辨证 · 方药 · 针灸 · 医案</small></div>' +
        '<div class="entry-grid">' +
          entry('pulse', 'i-red', '六经辨证', '勾选症状，按八纲与六经公式推断证型、候选方剂与鉴别要点。', '#/bianzheng') +
          entry('flask', 'i-jade', '经方库', (s.formulas || 314) + ' 首经方，按六经、类别、功用检索，查看组成、方解与原文条文。', '#/fang') +
          entry('leaf', 'i-amber', '本草库', (s.herbs || 463) + ' 味《神农本草经》药物，性味归经、功用、用量与倪师讲解。', '#/ben') +
          entry('target', 'i-blue', '针灸穴位', (s.acupoints || 401) + ' 穴、《针灸》处方 ' + (s.acuRx || 381) + ' 条、透针 ' + (s.pen || 29) + ' 组、耳穴 ' + (s.ear || 50) + ' 个。', '#/xue') +
          entry('book', 'i-plum', '经典条文', '《伤寒论》《金匮要略》《黄帝内经》《神农本草经》《针灸》《汉唐》六源 ' + (s.classics || 1728) + ' 条原文。', '#/jing') +
          entry('file', 'i-red', '医案库', (s.cases || 1257) + ' 条临床医案表 + ' + (s.yian || 410) + ' 篇完整医案全文，可按病名、方剂、六经筛选。', '#/an') +
          entry('bookopen', 'i-jade', '讲义全集', '伤寒、金匮、内经、针灸、演讲、扶阳论坛、重症讲义等 ' + (NHX.D ? '' : '') + '15 部原典讲义。', '#/book') +
          entry('layers', 'i-amber', '心法速查', '六经公式、治感冒六方、剂量速查、病机十九条、危重红线一页查完。', '#/suc') +
          entry('chat', 'i-blue', '倪师问答', '用倪海厦的口吻回答你的中医问题，附带文献证据与固定免责提示。', '#/ask') +
        '</div>' +

        '<div class="sec-t">六经总览<small>开 · 阖 · 枢</small></div>' +
        '<div class="liu-grid" id="liuGrid"></div>' +
        '<p class="note" style="margin-top:10px">点开任意一经，进入对应辨证；六经开阖枢出自《黄帝内经·阴阳离合篇》，倪师以「太阳为开，少阳为枢，阳明为阖」统御三阳。' +
        ' 欲解时：太阳巳至未 · 阳明申至戌 · 少阳寅至辰 · 太阴亥至丑 · 少阴子至寅 · 厥阴丑至卯。</p>' +

        '<div class="grid g2" style="margin-top:22px">' +
          '<div class="quote-card"><p>' + esc(q[0]) + '</p><div class="who">—— ' + esc(q[1]) + '</div></div>' +
          '<div class="card pad"><div class="sec-t" style="margin-top:0">今日临证提醒<small>三条红线</small></div>' +
            '<div class="note" style="line-height:2">' +
            '① 胸痛胸闷 + 大汗 / 放射痛 → <b>立即送医</b><br>' +
            '② 突发半身不遂、口眼歪斜、言语不清 → <b>立即送医</b><br>' +
            '③ 大出血、意识不清、持续高热抽搐、剧烈腹痛拒按 → <b>立即送医</b>' +
            '</div>' +
            '<p class="note" style="margin-top:12px">本程序为中医学习工具，不提供个体化诊断与处方。身体不适请就诊执业中医师。</p>' +
          '</div>' +
        '</div>' +
        '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

      /* 六经小卡 */
      var grid = $('#liuGrid', view);
      NHX.engine.liu.forEach(function (l) {
        var d = document.createElement('div');
        d.className = 'liu';
        d.innerHTML = '<b>' + l.k + '</b><span>' + l.open + ' · ' + (l.position.split(' · ')[0]) + '</span>' +
          '<span class="st" style="background:var(--' + l.color + '-bg);color:var(--' + l.color + ')">' + l.tip + '</span>';
        d.addEventListener('click', function () { NHX.go('#/bianzheng?liu=' + encodeURIComponent(l.k)); });
        grid.appendChild(d);
      });
      $$('.entry', view).forEach(function (e) {
        e.addEventListener('click', function () { NHX.go(e.getAttribute('data-h')); });
      });

      function entry(ico, cls, t, p, href) {
        return '<div class="entry" data-h="' + href + '"><div class="ico ' + cls + '">' + icon(ico) + '</div>' +
          '<div><h3>' + t + '</h3><p>' + p + '</p></div><span class="arr">' + icon('chev') + '</span></div>';
      }
    }
  };
})();
