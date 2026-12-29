/* ===== 六经辨证 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon, E;
  var pick = {};      /* 已选症状 */
  var lastDiag = null;

  function liuName(k) { return k; }

  NHX.pages.bianzheng = {
    title: '六经辨证',
    render: function (view, params, query) {
      E = NHX.engine;
      pick = {}; lastDiag = null;
      var preLiu = query && query.liu ? query.liu : '';

      view.innerHTML =
        '<div class="page-head"><div><h1>六经辨证 <span class="em">·</span> 观其脉证，随证治之</h1>' +
        '<p>依倪海厦《伤寒论讲义》《黄帝内经讲义》的六经公式：勾选你看到的症状，或直接把自己的描述贴进文本框，右侧会给出六经归属、候选方证、鉴别与问诊补全建议。仅供学习参考。</p></div>' +
        '<button class="btn ghost sm" id="bzReset">' + icon('x') + '清空重来</button></div>' +

        '<div class="bz-layout">' +
          '<div class="bz-left">' +
            /* 步骤 1 */
            '<div class="bz-step"><h3><span class="no">1</span>描述你的情况<small>可自由输入，自动识别症状</small></h3>' +
              '<textarea class="bz-text" id="bzText" placeholder="例如：我怕冷、不出汗、脖子僵硬、浑身酸痛，发烧……（写完后点右侧「从文字识别症状」）"></textarea>' +
              '<div class="bz-run"><button class="btn pri sm" id="bzParse">' + icon('pulse') + '从文字识别症状</button>' +
              '<span class="hint" id="bzParseHint">支持：怕冷、不出汗、口苦、拉肚子、睡不着、手脚冰凉等日常说法</span></div>' +
            '</div>' +
            /* 步骤 2 */
            '<div class="bz-step"><h3><span class="no">2</span>勾选症状<small id="bzCount">已选 0 项</small></h3>' +
              '<div id="bzGroups"></div>' +
            '</div>' +
            /* 步骤 3 */
            '<div class="bz-step"><h3><span class="no">3</span>脉舌与八纲<small>脉舌矛盾时，以舌为准</small></h3>' +
              '<div class="yin-yang" id="bzYY"></div>' +
              '<div style="margin-top:10px" class="link-list">' +
                '<button class="btn xs" id="bzPulse">' + icon('pulse') + ' 脉象速查</button>' +
                '<button class="btn xs" id="bzTongue">' + icon('leaf') + ' 舌象速查</button>' +
                '<button class="btn xs" id="bz7">' + icon('layers') + ' 七步走流程</button>' +
              '</div>' +
            '</div>' +
            /* 合病并病 */
            '<div class="bz-step" id="bzHbWrap" style="display:none"><h3><span class="no">＋</span>合病 / 并病提示<small>两经同见</small></h3><div id="bzHb"></div></div>' +
          '</div>' +

          '<div class="bz-right bz-result" id="bzRes"></div>' +
        '</div>' +
        '<div class="disclaim">⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。</div>';

      /* 症状分组 */
      var gh = '';
      E.symGroups.forEach(function (g, gi) {
        gh += '<div style="margin-bottom:12px"><div class="small muted" style="margin-bottom:5px;font-weight:600;letter-spacing:.04em">' + g.g + '</div><div class="sym-list">';
        g.items.forEach(function (it) {
          gh += '<span class="chip" data-k="' + esc(it.k) + '">' + esc(it.k) + '</span>';
        });
        gh += '</div></div>';
      });
      $('#bzGroups', view).innerHTML = gh;
      $$('#bzGroups .chip', view).forEach(function (c) {
        c.addEventListener('click', function () {
          var k = c.getAttribute('data-k');
          if (pick[k]) { delete pick[k]; c.classList.remove('on'); }
          else { pick[k] = true; c.classList.add('on'); }
          /* 同步回文本框：把所有已选症状拼成一句话 */
          var sel = Object.keys(pick);
          var ta = $('#bzText', view);
          if (ta) ta.value = sel.join('、');
          update();
        });
      });

      /* 八维 */
      var yy = E.yanbing;
      $('#bzYY', view).innerHTML =
        '<div class="yy-col cold"><h5>' + icon('leaf') + esc(yy.cold.title) + '</h5><ul>' + yy.cold.items.map(function (x) { return '<li><b>' + x[0] + '</b>：' + esc(x[1]) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="yy-col hot"><h5>' + icon('pulse') + esc(yy.hot.title) + '</h5><ul>' + yy.hot.items.map(function (x) { return '<li><b>' + x[0] + '</b>：' + esc(x[1]) + '</li>'; }).join('') + '</ul></div>';

      $('#bzPulse', view).addEventListener('click', function () { NHX.modal(popTable('脉象速查', ['脉象', '主病', '说明'], E.pulses, 'pulse')); });
      $('#bzTongue', view).addEventListener('click', function () { NHX.modal(popTable('舌象速查', ['舌象', '主病', '说明'], E.tongues, 'leaf')); });
      $('#bz7', view).addEventListener('click', function () {
        NHX.modal('<h2>' + icon('layers') + ' 倪师七步走辨证法<button class="iconbtn x">' + icon('x') + '</button></h2>' +
          '<p class="sub">从定表里到精细加减，一步不跳。</p>' +
          '<div class="big-formula">' + E.sevenSteps.map(function (s, i) {
            return '<div style="margin-bottom:8px"><b style="color:var(--red)">' + (i + 1) + '. ' + s[0] + '</b>　' + esc(s[1]) + '</div>';
          }).join('') + '</div>');
      });

      $('#bzReset', view).addEventListener('click', function () {
        pick = {}; $$('#bzGroups .chip', view).forEach(function (c) { c.classList.remove('on'); });
        $('#bzText', view).value = ''; update();
      });
      /* 分水岭数据不载入也能辨证，先悄悄载着；点识别失败时才等它 */
      if (NHX.load && !(NHX.D && NHX.D.fenshui)) { try { NHX.load('fenshui'); } catch (eL) {} }

      $('#bzParse', view).addEventListener('click', function () {
        var t = $('#bzText', view).value;
        var hits = E.extractSymptoms(t);
        var negs = hits.negated || [];
        if (!hits.length && !negs.length) {
          if (!String(t || '').trim()) { NHX.toast('先写一句你的情况，再点识别'); return; }
          var go = function () {
            var h2 = E.extractSymptoms(t);
            NHX.toast('暂时没认出具体症状，下面给了几条自查线索');
            showNoHit(t, h2);
          };
          if (NHX.D && NHX.D.fenshui) go();
          else if (NHX.load) NHX.load('fenshui').then(go, go);
          else go();
          return;
        }
        if (!hits.length && negs.length) {
          $('#bzParseHint', view).textContent = '你写的都是否定：' + negs.join('、') + '（已按“没有”排除，未勾选）';
          NHX.toast('只识别到否定表达，已排除：' + negs.join('、'));
          return;
        }
        hits.forEach(function (k) {
          pick[k] = true;
          var c = $('#bzGroups .chip[data-k="' + k.replace(/"/g, '\\"') + '"]', view);
          if (c) c.classList.add('on');
        });
        var ta = $('#bzText', view);
        if (ta) ta.value = Object.keys(pick).join('、');
        $('#bzParseHint', view).textContent = '识别到 ' + hits.length + ' 项：' + hits.join('、') +
          (negs.length ? '　｜　已按否定排除 ' + negs.length + ' 项：' + negs.join('、') : '');
        if (negs.length) NHX.toast('已按否定排除：' + negs.join('、'));
        update();
      });

      if (preLiu) {
        /* 预选该经的提纲症状 */
        var map = {
          '太阳': ['脉浮', '头项强痛', '恶寒'], '阳明': ['身热', '汗出', '不恶寒反恶热', '脉大'],
          '少阳': ['口苦', '咽干', '目眩', '往来寒热'], '太阴': ['腹满', '呕吐', '食不下', '自利'],
          '少阴': ['脉微细', '但欲寐', '恶寒', '手足厥冷'], '厥阴': ['消渴', '气上撞心', '心中疼热', '饥不欲食']
        }[preLiu] || [];
        map.forEach(function (k) {
          if (E.symIndex[k]) { pick[k] = true; var c = $('#bzGroups .chip[data-k="' + k + '"]', view); if (c) c.classList.add('on'); }
        });
        if (map.length) NHX.toast('已预选「' + preLiu + '」提纲症状，可自行增减');
      }
      update();

      /* ---------- 渲染结果 ---------- */
      function update() {
        var keys = Object.keys(pick);
        $('#bzCount', view).textContent = '已选 ' + keys.length + ' 项';
        var box = $('#bzRes', view);
        if (!keys.length) {
          box.innerHTML = '<div class="empty-res"><b>六经辨证</b>还没有勾选症状。<br>先在左边勾一勾，或者把不舒服写进第 1 步的文本框。' +
            '<div class="note" style="margin-top:12px;line-height:2">六经提纲：<br>太阳「脉浮，头项强痛而恶寒」<br>阳明「胃家实」<br>少阳「口苦，咽干，目眩」<br>太阴「腹满而吐，食不下，自利益甚」<br>少阴「脉微细，但欲寐」<br>厥阴「消渴，气上撞心，心中疼热」</div></div>';
          $('#bzHbWrap', view).style.display = 'none';
          return;
        }
        var d = E.diagnose(keys); lastDiag = d;
        /* ---- 危重红线前置：先看有没有高风险组合，再谈辨证 ---- */
        var risk = E.riskBySymptoms ? E.riskBySymptoms(keys) : null;
        if (risk && risk.level === 'high') {
          box.innerHTML = '<div class="redline-box"><div class="rl-k">⚠️ 先别辨证，先看这个</div>' +
            '<div class="rl-t">' + esc(risk.r.t) + '</div>' +
            '<div class="rl-d">' + esc(risk.r.d) + '</div>' +
            '<p class="rl-p">这样的症状（哪怕只出现一项），不是在家里抓药能处理的。先把人送急诊，该打 120 就打 120，命保住再谈调理。</p>' +
            '<p class="rl-p">已选症状里有 <b>' + esc(keys.join('、')) + '</b>，对应的方剂推荐先不显示——等医生排除急症之后，再来辨证开方也不迟。</p>' +
            '<div class="rl-n">' + esc(E.REDL_DISC || '') + '　<a href="#/ask" class="linkbtn">去问倪师</a></div></div>';
          $('#bzHbWrap', view).style.display = 'none';
          return;
        }
        var warnHtml = risk ? '<div class="redline-warn"><b>⚠️ 先排除急症</b>：' + esc(risk.r.t) + ' —— ' + esc(risk.r.d) + '</div>' : '';
        if (!d.cands.length) {
          var rawQ = ($('#bzText', view) && $('#bzText', view).value) || '';
          var sg2 = (E.suggest ? E.suggest(keys.join(' ') + ' ' + rawQ) : []) || [];
          var h2 = '<div class="empty-res nohit"><b>暂未匹配到典型证型</b>' +
            '<div class="small" style="margin:8px 0 12px;color:var(--ink-2);line-height:1.85">已选：<i>' + esc(keys.join('、')) + '</i><br>' +
            '这套症状组合不在 35 个常见证型里。可以再补几项（脉象、舌象、出汗、口渴、大小便），或者先把主治那一头对清楚。</div>';
          if (sg2.length) {
            h2 += '<div class="nohit-t">按分水岭自查 · 先分清这几组</div><div class="nohit-list">' +
              sg2.map(function (x) { return '<div class="nohit-row"><b>' + esc(x.s) + '</b><span>' + esc(x.q) + '</span><em>' + esc(x.m) + '</em></div>'; }).join('') + '</div>';
          }
          h2 += '<div class="nohit-act"><button class="btn xs" data-goto="fsl">' + icon('book') + ' 看「分水岭问诊」全部 12 组</button>' +
            '<button class="btn xs" data-goto="ask">' + icon('ask') + ' 直接去问倪师</button></div></div>';
          box.innerHTML = h2;
          $$('[data-goto]', box).forEach(function (b) {
            b.addEventListener('click', function () {
              var k = b.getAttribute('data-goto');
              if (k === 'ask') NHX.go('#/ask?q=' + encodeURIComponent(keys.join(' ').slice(0, 60)));
              else NHX.go('#/suc?t=fsl');
            });
          });
          return;
        }
        /* 六经聚合排序 */
        var ls = [];
        Object.keys(d.liuScore).forEach(function (k) { if (k !== '金匮杂病' && d.liuScore[k] > 0) ls.push([k, d.liuScore[k]]); });
        ls.sort(function (a, b) { return b[1] - a[1]; });
        var top = d.cands[0];
        var maxS = top.score;
        var liuTop = ls.length ? ls[0] : [top.p.liu, 0];
        var meta = E.liuMap[liuTop[0]] || null;

        var html = '<div class="result-main">' + warnHtml +
          '<div class="res-jing"><div class="big">' + esc(top.p.liu) + '</div>' +
          '<div class="sub">最高匹配：<b>' + esc(top.p.name) + '</b><br>匹配度 ' + top.score + ' / 100</div></div>' +
          '<div class="scorebar"><i style="width:' + top.score + '%"></i></div>' +
          '<div class="res-meta">' +
            (meta ? '<span class="tag red">' + meta.open + ' · ' + esc(meta.position) + '</span>' : '') +
            '<span class="tag line">欲解时 ' + esc(meta ? meta.jie : (top.p.liu === '金匮杂病' ? '—' : '—')) + '</span>' +
            '<span class="tag jade">已选 ' + keys.length + ' 项 · 命中 ' + top.hit.length + ' 项</span>' +
          '</div>' +
          '<div class="res-block"><h4>六经归属排序</h4><div class="small">' + ls.slice(0, 4).map(function (x, i) {
            var pct = Math.min(100, Math.round(x[1] / (ls[0][1] || 1) * 100));
            return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px"><span style="width:34px;font-weight:600">' + x[0] + '</span>' +
              '<span class="scorebar" style="flex:1;margin:0"><i style="width:' + pct + '%"></i></span><span class="mono small muted" style="width:30px;text-align:right">' + pct + '</span></div>';
          }).join('') + '</div></div>' +
          '<div class="res-block"><h4>主方方向</h4>' +
            '<div class="fx-item" data-f="' + esc(top.p.formula) + '"><span class="rk">1</span><span class="nm">' + esc(top.p.formula) + '</span><span class="tag jade">' + esc(top.p.plan) + '</span></div>' +
            (top.p.alt || []).slice(0, 4).map(function (a, i) {
              return '<div class="fx-item" data-f="' + esc(a) + '"><span class="rk">' + (i + 2) + '</span><span class="nm">' + esc(a) + '</span><span class="why">备用</span></div>';
            }).join('') +
          '</div>' +
          '<div class="res-block"><h4>辨证要点</h4><p class="small" style="color:var(--ink-2);line-height:1.85">' + esc(top.p.guizhi) + '</p></div>';

        /* miss 追问 */
        var fu = E.followup(top);
        if (fu.length) {
          html += '<div class="res-block"><h4>问诊补全 · 再确认这些症状</h4><div class="chips">' + fu.map(function (k) {
            return '<span class="chip addmiss" data-k="' + esc(k) + '">＋ ' + esc(k) + '</span>';
          }).join('') + '</div></div>';
        }
        /* 鉴别 */
        if (top.p.jianbie && top.p.jianbie.length) {
          html += '<div class="res-block"><h4>鉴别诊断</h4><table class="diff-tbl"><tr><th>易混证型</th><th>鉴别要点</th></tr>' +
            top.p.jianbie.map(function (x) { return '<tr><td><b>' + esc(x[0]) + '</b></td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table></div>';
        }
        /* 其他候选 */
        if (d.cands.length > 1) {
          html += '<div class="res-block"><h4>其他候选证型</h4>';
          d.cands.slice(1, 5).forEach(function (c) {
            html += '<div class="fx-item alt-cand" data-i="' + d.cands.indexOf(c) + '"><span class="rk">' + (d.cands.indexOf(c) + 1) + '</span><span class="nm" style="font-size:13px">' + esc(c.p.name) + '</span><span class="why">' + c.score + '%</span></div>';
          });
          html += '</div>';
        }
        html += '</div>';
        box.innerHTML = html;

        $$('.fx-item[data-f]', box).forEach(function (el) {
          el.addEventListener('click', function () {
            var n = el.getAttribute('data-f');
            if (NHX.openFormula) NHX.openFormula(n);
            else NHX.go('#/fang/' + encodeURIComponent(n));
          });
        });
        $$('.addmiss', box).forEach(function (el) {
          el.addEventListener('click', function () {
            var k = el.getAttribute('data-k'); pick[k] = true;
            var c = $('#bzGroups .chip[data-k="' + k.replace(/"/g, '\\"') + '"]', view); if (c) c.classList.add('on');
            update();
          });
        });
        $$('.alt-cand', box).forEach(function (el) {
          el.addEventListener('click', function () {
            var i = +el.getAttribute('data-i'); var c = d.cands[i]; if (!c) return;
            showCand(c);
          });
        });

        /* 合病并病 */
        var hbw = $('#bzHbWrap', view), hbBox = $('#bzHb', view);
        var hbHits = [];
        if (ls.length >= 2) {
          var l1 = ls[0][0], l2 = ls[1][0];
          E.hebing.forEach(function (h) {
            if ((h.a === l1 && h.b === l2) || (h.a === l2 && h.b === l1)) hbHits.push(h);
          });
        }
        if (hbHits.length) {
          hbw.style.display = '';
          hbBox.innerHTML = hbHits.map(function (h) {
            return '<div class="clause"><b style="color:var(--red)">' + esc(h.a) + ' + ' + esc(h.b) + ' → ' + esc(h.f) + '</b><br><span class="small muted">' + esc(h.note) + '</span></div>';
          }).join('');
        } else hbw.style.display = 'none';
      }

      /* 一个症状都没识别出来：别只弹一句提示，给出分水岭自查线索 + 可直接点的推荐问法 */
      function showNoHit(text, hits) {
        var box = $('#bzRes', view);
        var sg = (hits && hits.suggest) || [], ask = (hits && hits.suggestAsk) || [];
        var h = '<div class="empty-res nohit"><b>没认出来？换个说法再试试</b>' +
          '<div class="small" style="margin:8px 0 12px;color:var(--ink-2);line-height:1.9">你写的是：<i>' + esc(String(text).slice(0, 80)) + '</i><br>' +
          '程序靠「症状词 + 日常说法」来认，太笼统的话（比如「不舒服」「不得劲」）认不出来。照着下面的分水岭句式补一句就行。</div>';
        if (ask.length) {
          h += '<div class="nohit-t">这几句最接近你的说法，点一句看该怎么问</div><div class="nohit-list">' +
            ask.map(function (x) { return '<div class="nohit-row"><b>' + esc(x.a) + '</b><span>' + esc(x.q) + '</span><em>' + esc(x.m) + '</em></div>'; }).join('') + '</div>';
        }
        if (sg.length) {
          h += '<div class="nohit-t">按分水岭自查 · 先分清这几组</div><div class="nohit-list">' +
            sg.map(function (x) { return '<div class="nohit-row"><b>' + esc(x.s) + '</b><span>' + esc(x.q) + '</span><em>' + esc(x.m) + '</em></div>'; }).join('') + '</div>';
        }
        if (!sg.length && !ask.length) {
          h += '<div class="nohit-t">可以照着这个顺序讲一遍</div>' +
            '<div class="nohit-tip">① 最难受的是哪里（头、胸、肚子、手脚…）　② 怕冷还是怕热　③ 有汗没汗<br>④ 口渴不渴、想喝热水还是冷水　⑤ 大便怎样（干、稀、几天一次）　⑥ 小便颜色<br>⑦ 睡眠怎样　⑧ 舌苔颜色厚薄、脉象（会的话）</div>';
        }
        h += '<div class="nohit-act"><button class="btn xs" data-goto="fsl">' + icon('book') + ' 看「分水岭问诊」全部 12 组</button>' +
          '<button class="btn xs" data-goto="ask">' + icon('ask') + ' 直接去问倪师</button></div></div>';
        box.innerHTML = h;
        $$('[data-goto]', box).forEach(function (b) {
          b.addEventListener('click', function () {
            var k = b.getAttribute('data-goto');
            if (k === 'ask') NHX.go('#/ask?q=' + encodeURIComponent(String(text).slice(0, 60)));
            else NHX.go('#/suc?t=fsl');
          });
        });
      }

      /* 点击其他候选：弹出该证型详情的简化抽屉 */
      function showCand(c) {
        var p = c.p;
        NHX.drawer({
          title: esc(p.name), sub: '匹配度 ' + c.score + '% · 命中：' + c.hit.join('、'),
          body: '<div class="dblock"><h3>辨证要点</h3><p>' + esc(p.guizhi) + '</p></div>' +
            '<div class="dblock"><h3>治法</h3><p>' + esc(p.plan) + '</p></div>' +
            '<div class="dblock"><h3>主方</h3><div class="link-list"><span class="btn xs">' + esc(p.formula) + '</span>' + (p.alt || []).map(function (a) { return '<span class="btn xs">' + esc(a) + '</span>'; }).join('') + '</div></div>' +
            (p.need ? '<div class="dblock"><h3>所需症状（已命中 / 未命中）</h3><div class="chips">' + p.need.filter(function (x) { return x[1] > 0; }).map(function (x) {
              return '<span class="tag ' + (c.hit.indexOf(x[0]) >= 0 ? 'jade' : 'line') + '">' + esc(x[0]) + '</span>';
            }).join('') + '</div></div>' : ''),
          after: function (m) {
            $$('.btn.xs', m).forEach(function (b) {
              b.addEventListener('click', function () { NHX.closeDrawer(); if (NHX.openFormula) NHX.openFormula(b.textContent); });
            });
          }
        });
      }
    }
  };

  function popTable(title, heads, rows, ico) {
    var html = '<h2>' + icon(ico) + ' ' + title + '<button class="iconbtn x">' + icon('x') + '</button></h2>' +
      '<table class="ctbl" style="margin-top:10px"><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="small muted">' + esc(r[2]) + '</td></tr>'; }).join('') + '</table>';
    return html;
  }
})();
