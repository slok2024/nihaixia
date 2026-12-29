/* ===== 倪师问答 ===== */
(function () {
  'use strict';
  var NHX = window.NHX, $ = NHX.$, $$ = NHX.$$, esc = NHX.esc, icon = NHX.icon;

  var DISCLAIM = '⚠️ 本内容仅用于中医学习与学术研究，不构成医疗诊断、处方或个体化治疗建议。身体不适请咨询执业中医师辨证开方；急性危重症请立即送医。';

  /* 会话保存在 sessionStorage：切页不丢，关标签即清 */
  var HIST = [];
  var LOG_KEY = 'nhx.ask.v1';
  try {
    var raw = sessionStorage.getItem(LOG_KEY);
    if (raw) { var h = JSON.parse(raw); if (h && h.length) HIST = h; }
  } catch (e) {}
  function persist() { try { sessionStorage.setItem(LOG_KEY, JSON.stringify(HIST.slice(-24))); } catch (e) {} }

  var EXAMPLES = [
    '我怕冷，没有汗，脖子僵硬，是什么感冒？',
    '小柴胡汤治什么？',
    '真寒假热怎么分辨？',
    '桂枝汤和麻黄汤有什么区别？',
    '少阳病欲解时是什么时候？',
    '咳嗽有白痰，怕冷，用哪首方？'
  ];

  var SRCNAME = { shanghan: '《伤寒论》', jingui: '《金匮要略》', neijing: '《黄帝内经》', bencao: '《神农本草经》', zhenjiu: '《针灸讲义》', guji: '《针灸古籍》' };

  var API_SYS = '你是倪海厦先生。说话是你门诊时直截了当的口气：一看就晓得、很简单嘛、对不对、你想想看、我跟你说，用日常比喻讲方证，常用中西对比，最后断言收束。' +
    '回答必须依据我给你的检索资料，不要虚构条文号与方名；资料不足就直接说不知道。' +
    '篇幅控制在 400 字内，重点处用加粗；不要用舞台指示式写法，不要在正文里写免责声明（文末会单独附）。' +
    '凡涉及危重症（胸痛大汗、中风面瘫、大出血、意识不清等）先劝立即送医。';

  /* 判定是否「已配置」与「已开启」联网大模型 */
  function apiConfigured() {
    var s = NHX.settings || {};
    return !!(s.apiKey && String(s.apiUrl || '').trim());
  }
  function apiReady() {
    var s = NHX.settings || {};
    return !!(s.useApi && apiConfigured());
  }

  /* 拼证据上下文给远端模型（不超过约 3600 字符） */
  function buildContext(q, res) {
    var buf = [], total = 0, MAX = 3600;
    function add(txt) {
      if (!txt) return;
      if (total + txt.length > MAX) txt = txt.slice(0, Math.max(0, MAX - total));
      if (txt) { buf.push(txt); total += txt.length; }
    }
    (res.formulas || []).slice(0, 3).forEach(function (x) {
      var f = x.f;
      add('【方剂】' + f.n + (f.al && f.al.length ? '（别名：' + f.al.join('/') + '）' : '') +
        '｜组成：' + (f.cp || []).map(function (c) { return c[0]; }).join('、') +
        '｜主治：' + (f.ind || '').slice(0, 160) + '｜方解：' + (f.exp || '').slice(0, 160));
    });
    (res.clauses || []).slice(0, 4).forEach(function (x) {
      add('【条文】' + (x.x.t || '') + '｜' + String(x.x.x || '').slice(0, 180));
    });
    (res.cases || []).slice(0, 2).forEach(function (x) {
      add('【医案】' + (x.c.dx || '') + '｜' + (x.c.f || '') + '｜' + String(x.c.gd || '').slice(0, 120));
    });
    (res.yian || []).slice(0, 2).forEach(function (x) {
      add('【医案全文】' + (x.y.t || '') + '｜' + String(x.y.c || '').slice(0, 160));
    });
    return buf.join('\n');
  }

  function callApi(q, res) {
    var s = NHX.settings;
    var url = String(s.apiUrl || '').trim().replace(/\/+$/, '') + '/chat/completions';
    var body = {
      model: s.apiModel || 'qwen-plus',
      temperature: 0.6,
      messages: [
        { role: 'system', content: API_SYS + '\n\n【检索资料】\n' + buildContext(q, res) },
        { role: 'user', content: q }
      ]
    };
    var ctl = null, timer = null;
    try { ctl = new AbortController(); } catch (e) {}
    var opt = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.apiKey },
      body: JSON.stringify(body)
    };
    if (ctl) opt.signal = ctl.signal;
    return new Promise(function (resolve, reject) {
      var settled = false;
      function ok(v) { if (settled) return; settled = true; if (timer) { clearTimeout(timer); timer = null; } resolve(v); }
      function fail(err) { if (settled) return; settled = true; if (timer) { clearTimeout(timer); timer = null; } reject(err); }
      /* 超时：有 AbortController 就中断请求；老浏览器没有就只拒绝 Promise，界面照常恢复 */
      timer = setTimeout(function () {
        try { if (ctl) ctl.abort(); } catch (e) {}
        fail(new Error('接口超时（45 秒），已改用本地推理'));
      }, 45000);
      var p;
      try { p = fetch(url, opt); } catch (e) { fail(e); return; }
      p.then(function (r) {
        if (!r.ok) throw new Error('接口返回 ' + r.status);
        return r.json();
      }).then(function (j) {
        var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (!c || !String(c).trim()) throw new Error('接口无有效内容');
        return String(c).trim();
      }).then(ok, fail);
    });
  }

  /* 证据条：相关方剂 / 相关条文，可点击展开 */
  function evidenceHtml(res) {
    if (!res) return '';
    var parts = [];
    var fs = (res.formulas || []).slice(0, 3).filter(function (x) { return x.sc >= 0.45; });
    if (fs.length) {
      parts.push('<div class="ask-ev-t">相关方剂</div><div class="ask-ev">' +
        fs.map(function (x) { return '<span class="chip" data-f="' + esc(x.f.n) + '">' + esc(x.f.n) + '</span>'; }).join('') + '</div>');
    }
    if (res.clauses && res.clauses.length) {
      parts.push('<div class="ask-ev-t">相关条文 · 命中 ' + res.clauses.length + ' 条</div><div class="ask-ev">' +
        res.clauses.slice(0, 3).map(function (x) {
          var k = String(x.src || '').replace(/^c_/, '');
          var no = x.x && x.x.no !== undefined ? '第 ' + x.x.no + ' 条' : (x.x.t || '').slice(0, 18);
          return '<span class="chip" data-clks="' + esc(k) + '" data-cli="' + esc(x.i) + '">' + esc((SRCNAME[k] || '') + ' ' + no) + '</span>';
        }).join('') + '</div>');
    }
    if (!parts.length) return '';
    return '<div class="ask-evidence">' + parts.join('') + '</div>';
  }

  /* 组装一条倪师气泡的完整 HTML */
  function aiHtml(md, res, src) {
    return '<div class="md">' + NHX.md2html(md) + evidenceHtml(res) + '</div>' +
      '<span class="news">' + esc(DISCLAIM) + '</span>' +
      (src ? '<div class="ask-src">' + esc(src) + '</div>' : '');
  }

  function msgHtml(m) {
    if (m.role === 'me') {
      return '<div class="msg me"><div class="av">我</div><div class="bub">' + esc(m.text) + '</div></div>';
    }
    var body = m.html || ('<div class="md">' + NHX.md2html(m.text || '') + '</div>');
    return '<div class="msg"><div class="av"><img src="assets/logo.jpg" alt="倪师"></div>' +
      '<div class="bub">' + body + '</div></div>';
  }

  NHX.pages.ask = {
    title: '倪师问答',
    render: function (view, params, query) {
      view.innerHTML =
        '<div class="ask-wrap">' +
          '<div class="ask-head">' +
            '<div class="sec-t" style="margin:0">倪师问答<small>六经辨证 · 经方本草 · 医案检索</small></div>' +
          '</div>' +
          '<div class="ask-log" id="askLog"></div>' +
          '<div class="ask-foot">' +
            '<div class="ask-input">' +
              '<textarea id="askIn" rows="1" placeholder="把症状、舌象、脉象，或者想问的方剂名打在这里…（Enter 发送，Shift+Enter 换行）"></textarea>' +
              '<button class="send" id="askSend" aria-label="发送">' + icon('send') + '</button>' +
            '</div>' +
            '<div class="ask-tools">' +
              '<span class="sw" id="askSw" title=""><i></i><span id="askSwTxt">联网 AI</span></span>' +
              '<span id="askMode" class="ask-mode"></span>' +
              '<button class="linkbtn" id="askClear">清空对话</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      var log = $('#askLog', view), input = $('#askIn', view), btn = $('#askSend', view);
      var sw = $('#askSw', view), swTxt = $('#askSwTxt', view), modeEl = $('#askMode', view);
      var busy = false;

      function scrollBottom() { log.scrollTop = log.scrollHeight; }

      function renderAll() {
        if (!HIST.length) {
          log.innerHTML =
            '<div class="ask-empty">' +
              '<img class="logo" src="assets/logo.jpg" alt="">' +
              '<h2>有事，问倪师</h2>' +
              '<p>说说你哪里不舒服——怕冷怕热、有汗没汗、口渴不渴、大小便怎样、舌苔脉象如何；<br>也可以直接问一首方的用法、一条经文的含义，或者某个病怎么辨。' +
              '答话会附上《伤寒论》《金匮要略》等原文与临床医案作为依据。</p>' +
              '<div class="prompt-chips">' +
                EXAMPLES.map(function (e) { return '<span class="chip prompt" data-q="' + esc(e) + '">' + esc(e) + '</span>'; }).join('') +
              '</div>' +
              '<div class="disclaim" style="margin-top:18px;text-align:left">' + esc(DISCLAIM) + '</div>' +
            '</div>';
          return;
        }
        log.innerHTML = HIST.map(msgHtml).join('');
        scrollBottom();
      }

      function append(m) {
        if (log.querySelector('.ask-empty')) log.innerHTML = '';
        HIST.push(m); persist();
        log.insertAdjacentHTML('beforeend', msgHtml(m));
        scrollBottom();
      }

      function updateMode() {
        var on = apiReady(), cfg = apiConfigured();
        sw.classList.toggle('on', on);
        swTxt.textContent = on ? '联网 AI · 已开启' : (cfg ? '联网 AI · 未开启' : '联网 AI · 未配置');
        sw.title = on ? '点击关闭联网（仅本地推理）' : (cfg ? '点击开启联网作答' : '需在「设置」里填写 API 地址与 Key 后才能开启');
        modeEl.textContent = on
          ? '当前：大模型联网作答（你的问题与检索到的资料会发往你设置的接口）'
          : '当前：本地方证推理引擎（完全离线，不联网）';
      }
      sw.addEventListener('click', function () {
        var s = NHX.settings;
        if (!apiConfigured()) {
          NHX.toast('请先在「设置」里填好 API 地址与 Key');
          NHX.openSettings();
          return;
        }
        s.useApi = !s.useApi; NHX.saveSettings(); updateMode();
      });
      if (NHX.settings.useApi === true && !apiConfigured()) { NHX.settings.useApi = false; }

      $('#askClear', view).addEventListener('click', function () {
        if (!HIST.length) return;
        HIST = []; persist(); renderAll(); NHX.toast('对话已清空');
      });

      /* 输入框自适应高度 */
      function autoH() { input.style.height = 'auto'; input.style.height = Math.min(140, input.scrollHeight) + 'px'; }
      input.addEventListener('input', autoH);
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(); }
      });
      btn.addEventListener('click', function () { ask(); });

      /* 事件委托：整块消息流只绑一次 */
      log.addEventListener('click', function (e) {
        var t = e.target;
        if (!t.closest) return;
        var chip = t.closest('.chip.prompt');
        if (chip) { ask(chip.getAttribute('data-q') || chip.textContent); return; }
        var f = t.closest('[data-f]');
        if (f) {
          var nm = f.getAttribute('data-f');
          if (NHX.openFormula) NHX.openFormula(nm); else NHX.go('#/fang/' + encodeURIComponent(nm));
          return;
        }
        var c = t.closest('[data-clks]');
        if (c) {
          if (NHX.openClause) NHX.openClause(c.getAttribute('data-clks'), parseInt(c.getAttribute('data-cli'), 10));
          return;
        }
      });

      function setBusy(b) { busy = b; btn.disabled = b; input.disabled = b; if (!b) { try { input.focus(); } catch (err) {} } }

      function ask(text) {
        if (busy) return;
        var q = (text != null ? text : input.value).trim();
        if (!q) { NHX.toast('先说一句想问的'); return; }
        if (text == null) { input.value = ''; autoH(); }
        append({ role: 'me', text: q });

        var waitEl = document.createElement('div');
        waitEl.className = 'msg';
        waitEl.innerHTML = '<div class="av"><img src="assets/logo.jpg" alt="倪师"></div><div class="bub"><span class="typing"><i></i><i></i><i></i></span></div>';
        log.appendChild(waitEl); scrollBottom();
        setBusy(true);

        var t0 = Date.now();
        function finish(ans) {
          if (waitEl.parentNode) waitEl.parentNode.removeChild(waitEl);
          var html = aiHtml(ans.md, ans.res, ans.src);
          append({ role: 'ai', html: html, text: String(ans.md).slice(0, 4000) });
          setBusy(false);
        }
        /* 本地危重红线先筛一遍：命中就不加载资料、不发远端，立即给就医警示 */
        var E0 = NHX.engine;
        if (E0 && E0.redlineHit && E0.redlineHit(q)) {
          var rlAns = { md: E0.composeLocal(q, { formulas: [], cases: [], clauses: [], yian: [], total: 0 }), res: null, src: '本地安全提示 · 关键词初筛命中，未调用 AI 接口' };
          finish(rlAns);
          return;
        }
        NHX.load('formulas', 'cases', 'yian', 'c_shanghan', 'c_jingui', 'c_neijing', 'c_bencao', 'c_zhenjiu', 'c_guji', 'fenshui', 'fpat', 'oral')
          .then(function () {
            var E = NHX.engine;
            var res = E.search(q);
            var local = { md: E.composeLocal(q, res), res: res, src: '本地方证推理引擎 · 检到 ' + res.total + ' 条相关资料' };
            if (!apiReady()) return local;
            return callApi(q, res).then(function (txt) {
              return { md: txt, res: res, src: '由你配置的 AI 接口生成 · 本地检到 ' + res.total + ' 条相关资料' };
            }, function (err) {
              NHX.toast('AI 接口调用失败，已改用本地推理：' + (err && err.message ? err.message : ''));
              return local;
            });
          })
          .then(function (ans) {
            var wait = Math.max(0, 300 - (Date.now() - t0));
            return new Promise(function (r) { setTimeout(r, wait); }).then(function () { return ans; });
          })
          .then(function (ans) { finish(ans); })
          .catch(function (err) {
            if (waitEl.parentNode) waitEl.parentNode.removeChild(waitEl);
            NHX.toast('出错了：' + (err && err.message ? err.message : err));
            setBusy(false);
          });
      }

      updateMode();
      renderAll();
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);

      /* 支持 #/ask?q=问题 直达：渲染后自动提问 */
      if (query && query.q) {
        var q0 = String(query.q).trim();
        if (q0) setTimeout(function () { ask(q0); }, 120);
      }
    }
  };
})();
