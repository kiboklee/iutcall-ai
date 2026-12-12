/* =========================================================================
   내비서 AI — 사기 감별 화면
   · 판별은 scam/engine.js 의 규칙만 사용합니다(AI 추측 없음 · 서버 전송 없음).
   · 이 파일은 화면 표시와 버튼 연결만 담당합니다.
   ========================================================================= */
(function () {
  'use strict';

  var E = window.ScamEngine;
  var C = window.SCAM_CONTENT || {};
  var CATS = window.SCAM_CATEGORIES || {};
  if (!E) return;

  var MUST_NOT = [
    '문자에 적힌 번호로 다시 전화하지 않습니다.',
    '문자에 온 링크를 누르지 않습니다.',
    '출처를 모르는 앱(특히 .apk)을 설치하지 않습니다.',
    '선입금·충전금·수수료·세금을 보내지 않습니다.',
    '상품권 핀번호를 보내지 않습니다. 현금과 같습니다.',
    '인증번호·보안카드·비밀번호를 알려 주지 않습니다.',
    '신분증 사진을 보내지 않습니다.',
    '원격제어 앱(팀뷰어·애니데스크)을 설치하지 않습니다.',
    '현금을 직접 전달하지 않습니다.',
    '“가족에게 알리지 마세요”라는 말에 따르지 않습니다.'
  ];

  var SEV_TEXT = { critical: '치명', caution: '주의', info: '참고' };

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function sevClass(sev) { return sev === 'critical' ? 'high' : (sev === 'caution' ? 'caution' : 'info'); }

  /* ───────────────── 예시 ───────────────── */
  function renderExamples() {
    var box = $('#scamExamples');
    if (!box) return;
    var list = (C.EXAMPLES || []);
    box.innerHTML = list.map(function (e) {
      return '<button class="scam-ex" type="button" data-ex="' + esc(e.id) + '">' +
        '<span class="scam-ex-no">' + esc(e.no || '') + '</span>' +
        '<span class="scam-ex-label">' + esc(e.label || '') + '</span></button>';
    }).join('');
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ex]');
      if (!b) return;
      fillExample(b.dataset.ex);
    });
  }

  function fillExample(id) {
    var ex = (C.EXAMPLES || []).filter(function (e) { return e.id === id; })[0];
    var input = $('#scamInput');
    if (!ex || !input) return;
    input.value = ex.text;
    updateStatus();
    // 예시는 지어낸 샘플임을 알린 뒤 바로 검사합니다.
    var res = E.analyze(input.value);
    renderResult(res, input.value);
    var box = $('#scamResult');
    if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ───────────────── 결과 ───────────────── */
  function hitHtml(r, text) {
    var cls = sevClass(r.sev);
    var ev = (r.matches || []).map(function (m) {
      var s = Math.max(0, m.start - 26), e = Math.min(text.length, m.end + 26);
      var before = text.slice(s, m.start).replace(/\s+/g, ' ').replace(/^ /, '');
      var hit = text.slice(m.start, m.end).replace(/\s+/g, ' ');
      var after = text.slice(m.end, e).replace(/\s+/g, ' ').replace(/ $/, '');
      var line = (s > 0 ? '…' : '') + esc(before) + '<b>' + esc(hit) + '</b>' + esc(after) + (e < text.length ? '…' : '');
      return '<li>' + line + '</li>';
    }).join('');
    var chips = (r.cats || []).map(function (k) {
      var c = CATS[k];
      return '<span class="scam-chip">' + esc(c ? (c.emoji + ' ' + c.name) : k) + '</span>';
    }).join('');
    return '<div class="scam-hit ' + cls + '">' +
      '<div class="scam-hit-head"><span class="scam-sev ' + cls + '">' + SEV_TEXT[r.sev] + '</span>' +
      '<span class="scam-hit-title">' + esc(r.title) + '</span></div>' +
      '<p class="scam-hit-why">' + esc(r.why) + '</p>' +
      (ev ? '<ul class="scam-ev">' + ev + '</ul>' : '') +
      (chips ? '<div class="scam-chips">' + chips + '</div>' : '') +
      '</div>';
  }

  function urlHtml(u) {
    var flags = (u.flags || []).filter(function (f) { return f.id !== 'URL-OFFICIAL'; });
    var inner = '';
    if (u.official && !flags.length) {
      inner = '<p class="scam-url-ok">✓ 공식 주소 목록과 일치합니다.</p>';
    }
    if (flags.length) {
      inner += '<ul class="scam-url-flags">' + flags.map(function (f) {
        return '<li><span class="scam-sev ' + sevClass(f.sev) + '">' + SEV_TEXT[f.sev] + '</span> <b>' +
          esc(f.title) + '</b> — ' + esc(f.why) + '</li>';
      }).join('') + '</ul>';
    }
    if (!inner) inner = '<p class="scam-muted">이 주소에서는 규칙에 걸린 신호가 없습니다. (안전 판정 아님)</p>';
    return '<div class="scam-url-item"><div class="scam-url-raw">' + esc(u.raw) + '</div>' +
      '<div class="scam-url-host">접속 도메인: ' + esc(u.host || '확인 불가') + '</div>' + inner + '</div>';
  }

  function highlightHtml(text, ranges) {
    if (!ranges || !ranges.length) return esc(text);
    var out = '', pos = 0;
    ranges.forEach(function (r) {
      if (r.start < pos) return;
      out += esc(text.slice(pos, r.start));
      out += '<mark class="' + (r.sev === 'high' ? 'scam-hh' : 'scam-hc') + '">' +
        esc(text.slice(r.start, r.end)) + '</mark>';
      pos = r.end;
    });
    out += esc(text.slice(pos));
    return out;
  }

  function renderEmpty() {
    var box = $('#scamResult');
    if (!box) return;
    box.innerHTML = '<div class="scam-card scam-empty">' +
      '<b>아직 검사한 내용이 없습니다.</b>' +
      '<p>위에 문자를 붙여넣고 <b>검사하기</b>를 누르거나, 예시를 눌러 보세요.</p>' +
      '<p class="scam-muted">이 화면은 사기 여부를 확정하지 않습니다. 규칙에 걸린 <b>실제 문구</b>만 근거로 보여 드립니다.</p>' +
      '</div>';
  }

  function renderResult(res, text) {
    var box = $('#scamResult');
    if (!box) return;
    if (!text || !text.trim()) { renderEmpty(); return; }

    var pct = Math.min(100, Math.round(res.score / 150 * 100));
    var verdict =
      '<div class="scam-verdict ' + res.levelColor + '">' +
      '<div class="scam-verdict-top"><span class="scam-level">' + esc(res.levelLabel) + '</span></div>' +
      '<p class="scam-headline">' + esc(res.headline) + '</p>' +
      (res.categoryLine ? '<p class="scam-verdict-sub">가장 강한 신호: ' + esc(res.categoryLine) + '</p>' : '') +
      '<div class="scam-scorebar"><span style="width:' + pct + '%"></span></div>' +
      '<p class="scam-score-note">위험 점수 ' + res.score + '점(높을수록 위험) · 걸린 규칙 ' + res.stats.hitRules +
      '개 / 검사한 규칙 ' + res.stats.textRulesChecked + '개 · 찾은 주소 ' + res.stats.urls + '개</p>' +
      '</div>' +
      '<div class="scam-notice"><span aria-hidden="true">⚠️</span><span>' + esc(res.note) + '</span></div>';

    var hits = res.rules.length
      ? res.rules.map(function (r) { return hitHtml(r, text); }).join('')
      : '<div class="scam-hit info"><div class="scam-hit-head"><span class="scam-sev info">참고</span>' +
        '<span class="scam-hit-title">걸린 규칙이 없습니다</span></div>' +
        '<p class="scam-hit-why">사기 문구·주소 규칙 ' + res.stats.textRulesChecked + '개와 비교했지만 일치한 것이 없습니다. ' +
        '이것은 안전을 뜻하지 않습니다. 처음 보는 수법은 규칙에 없을 수 있습니다.</p></div>';

    var urls = res.urls.length
      ? '<div class="scam-urls"><h3>🔗 찾은 주소 ' + res.urls.length + '개</h3>' + res.urls.map(urlHtml).join('') + '</div>'
      : '';

    var hl = '<details class="scam-hl"><summary>입력한 글에서 걸린 부분 보기</summary>' +
      '<div class="scam-hl-text">' + highlightHtml(text, res.highlights) + '</div>' +
      '<p class="scam-muted">빨간 표시 = 치명 신호, 노란 표시 = 주의 신호</p></details>';

    var actions = '<div class="scam-actions">' +
      '<a class="scam-btn danger" href="tel:112">112 경찰</a>' +
      '<a class="scam-btn" href="tel:1332">1332 금융감독원</a>' +
      '<a class="scam-btn" href="tel:118">118 KISA</a>' +
      '</div>';

    box.innerHTML = verdict +
      '<div class="scam-hits"><h3>걸린 신호와 근거 ' + res.rules.length + '개</h3>' + hits + '</div>' +
      urls + hl + actions +
      '<p class="scam-inline-note">전화·방문이 이어져 혼자 판단하기 어려우면 <b>내비서 AI 상담(010-3338-9730)</b>이나 ' +
      '<a href="https://pf.kakao.com/_McwxmX/chat" target="_blank" rel="noopener">카카오톡 상담</a>으로 알려 주세요.</p>';
  }

  /* ───────────────── 긴급 대처 · 수법 백과 · 연락처 ───────────────── */
  function renderEmergency() {
    var box = $('#scamEmergency');
    if (!box) return;
    var sit = (C.SITUATIONS || []).map(function (s) {
      var steps = s.steps.map(function (st) {
        return '<li><b>' + esc(st.t) + '</b><span>' + esc(st.d) + '</span></li>';
      }).join('');
      return '<details class="scam-sit"><summary><span aria-hidden="true">' + esc(s.emoji || '•') + '</span> ' +
        esc(s.title) + '<small>' + esc(s.sub || '') + '</small></summary>' +
        '<ol class="scam-steps">' + steps + '</ol>' +
        (s.caution ? '<p class="scam-caution">' + esc(s.caution) + '</p>' : '') +
        '</details>';
    }).join('');

    box.innerHTML =
      '<div class="scam-emg">' +
      '<b>지금 돈이 나갔다면, 전화부터 하세요</b>' +
      '<p>송금 직후일수록 지급정지로 남은 돈을 지킬 수 있어요.</p>' +
      '<div class="scam-call-row">' +
      '<a class="scam-call" href="tel:112"><b>112</b><span>경찰 · 지급정지</span></a>' +
      '<a class="scam-call" href="tel:1332"><b>1332</b><span>금융감독원</span></a>' +
      '<a class="scam-call" href="tel:118"><b>118</b><span>KISA · 스미싱</span></a>' +
      '</div></div>' +
      '<h3 class="scam-h3">상황별 즉시 대처법</h3>' + sit;
  }

  function renderTypes() {
    var box = $('#scamTypes');
    if (!box) return;
    var principles = (C.PRINCIPLES || []).map(function (p) {
      return '<li><b>' + esc(p.n) + '. ' + esc(p.t) + '</b><span>' + esc(p.d) + '</span></li>';
    }).join('');
    var types = (C.TYPES || []).map(function (t) {
      var baits = t.baits.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
      var flow = t.flow.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
      var never = t.never.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');
      return '<details class="scam-type"><summary><span aria-hidden="true">' + esc(t.emoji || '•') + '</span> ' +
        '<b>' + esc(t.no || '') + '. ' + esc(t.name) + '</b><small>' + esc(t.oneLine || '') + '</small></summary>' +
        '<p class="scam-muted">경로: ' + esc(t.channel || '') + '</p>' +
        '<h4>이런 문구로 옵니다</h4><ul class="scam-baits">' + baits + '</ul>' +
        '<h4>진행 순서</h4><ol class="scam-steps">' + flow + '</ol>' +
        '<h4>절대 하지 마세요</h4><ul class="scam-never">' + never + '</ul>' +
        '</details>';
    }).join('');
    box.innerHTML = '<h3 class="scam-h3">돈을 보내기 전 3가지</h3>' +
      '<ul class="scam-principles">' + principles + '</ul>' +
      '<h3 class="scam-h3">8대 사기 수법 백과</h3>' + types;
  }

  function renderNever() {
    var box = $('#scamNever');
    if (!box) return;
    box.innerHTML = MUST_NOT.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');
  }

  function renderContacts() {
    var box = $('#scamContacts');
    if (!box) return;
    box.innerHTML = (C.CONTACTS || []).map(function (c) {
      var tel = c.tel ? '<a class="scam-btn" href="tel:' + esc(c.tel) + '">' + esc(c.tel) + ' 전화</a>' : '';
      var url = c.url ? '<a class="scam-btn" href="' + esc(c.url) + '" target="_blank" rel="noopener">' +
        esc(c.linkLabel || '사이트 열기') + '</a>' : '';
      return '<li class="scam-contact"><div><b>' + esc(c.org) + '</b><span>' + esc(c.note) + '</span></div>' +
        '<div class="scam-contact-btns">' + tel + url + '</div></li>';
    }).join('');
  }

  /* ───────────────── 검사 실행 ───────────────── */
  function updateStatus() {
    var input = $('#scamInput');
    var el = $('#scamLive');
    if (!input || !el) return;
    var n = E.extractUrls(input.value).length;
    el.textContent = '글자 ' + input.value.length + '자 · 주소 ' + n + '개';
  }

  function runCheck(scroll) {
    var input = $('#scamInput');
    var text = input ? input.value : '';
    if (!text.trim()) {
      renderEmpty();
      if (window.__naebiToast) window.__naebiToast('검사할 문자나 링크를 붙여넣어 주세요');
      return;
    }
    var res = E.analyze(text);
    renderResult(res, text);
    if (scroll) {
      var box = $('#scamResult');
      if (box && box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return res;
  }

  function init() {
    var input = $('#scamInput');
    if (!input) return;

    renderExamples();
    renderEmergency();
    renderTypes();
    renderNever();
    renderContacts();
    renderEmpty();

    var check = $('#scamCheck');
    if (check) check.addEventListener('click', function () { runCheck(true); });

    var clear = $('#scamClear');
    if (clear) clear.addEventListener('click', function () {
      input.value = '';
      updateStatus();
      renderEmpty();
      input.focus();
    });

    input.addEventListener('input', updateStatus);
    updateStatus();

    var rules = $('#scamRuleCount');
    if (rules) rules.textContent = E.ruleCount;
    var off = $('#scamOfficialCount');
    if (off) off.textContent = (E.officialDomains || []).length;
    var ver = $('#scamVersion');
    if (ver) ver.textContent = E.VERSION;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
