/* =========================================================
   딱콜 AI — 시제품 웹앱 동작
   (모든 데이터는 시연용 예시입니다)
   ========================================================= */
'use strict';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won = n => Number(n).toLocaleString('ko-KR') + '원';
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------------- 시연용 데이터 ---------------- */
const SERVICES = [
  { id:'grocery', icon:'🛒', name:'장보기·마트 심부름', desc:'우유, 계란, 채소… 필요한 것만 사다 드려요', price:8000, unit:'1건', time:'약 40분', tag:'가장 많이 찾아요', warm:true, group:'장보기', goods:'물품 실비 별도(보통 1~2만 원)' },
  { id:'pharm', icon:'💊', name:'약국·처방약 받아오기', desc:'처방전 사진만 주시면 약국에서 받아 드려요', price:6000, unit:'1건', time:'약 25분', group:'장보기', goods:'약값은 영수증 그대로' },
  { id:'hospital', icon:'🏥', name:'병원 동행', desc:'접수·수납·진료실 안내까지 함께 가요', price:45000, unit:'3시간', time:'3시간', tag:'보호자 안심', warm:true, group:'병원', companion:true, helper:'최영수', goods:'교통비·비급여 본인 부담', ph:'예) 동구 보건소, 내일 오전 10시' },
  { id:'walk', icon:'🚶', name:'산책 동행', desc:'단지·공원을 1시간 함께 걸어 드려요', price:20000, unit:'1시간', time:'약 1시간', tag:'동행 신규', warm:true, group:'동행', companion:true, helper:'김미숙', goods:'음료·간식 실비 별도', ph:'예) 송현동 근린공원, 오후 4시부터 1시간' },
  { id:'movie', icon:'🎬', name:'영화·나들이 동행', desc:'영화관·전시·공원 나들이를 같이 가요', price:35000, unit:'3시간', time:'3시간', tag:'동행 신규', warm:true, group:'동행', companion:true, helper:'정미경', goods:'관람료·교통비 별도', ph:'예) CGV 송현, 토요일 오후 2시 영화' },
  { id:'market', icon:'🧺', name:'시장·장보기 동행', desc:'전통시장·마트를 함께 돌며 장바구니를 들어 드려요', price:25000, unit:'2시간', time:'약 2시간', group:'동행', companion:true, helper:'최영수', goods:'물품 실비 별도', ph:'예) 송현시장, 수요일 오전 10시' },
  { id:'office', icon:'🏛️', name:'관공서 서류 대행', desc:'주민센터·등본·인감 등 서류를 대신 받아 와요', price:15000, unit:'1건', time:'약 1시간', group:'서류', goods:'수수료·증명서 발급비 별도' },
  { id:'meal', icon:'🍲', name:'반찬·식사 챙김', desc:'따뜻한 반찬과 죽을 사다 드려요', price:12000, unit:'1건', time:'약 40분', group:'장보기', goods:'음식값 실비 별도' },
  { id:'repair', icon:'💡', name:'생활 수리·전등 교체', desc:'전등, 수도꼭지, 문고리 간단 수리', price:20000, unit:'1건', time:'약 1시간', group:'집안일', goods:'부품값 별도(영수증 첨부)' }
];

const ITEMS = [
  { id:'wheel', icon:'🪑', name:'접이식 휠체어', owner:'박정자 님', dist:'420m · 송현동', price:3000, deposit:20000, rating:4.9, reviews:23, cat:'이동', note:'가볍게 접혀서 차 트렁크에 들어가요. 사용법도 알려 드려요.' },
  { id:'drill', icon:'🔧', name:'전동 드릴 세트', owner:'김현우 님', dist:'250m · 송현동', price:2000, deposit:10000, rating:4.8, reviews:41, cat:'공구', note:'비트 12종 포함. 벽에 못 박을 때 딱 좋아요.' },
  { id:'car', icon:'🚗', name:'유아 카시트', owner:'이수진 님', dist:'610m · 송현동', price:5000, deposit:30000, rating:5.0, reviews:12, cat:'육아', note:'만 1~4세용. 세척해서 보관 중이에요.' },
  { id:'ladder', icon:'🪜', name:'3단 사다리', owner:'최영수 님', dist:'180m · 만석동', price:1000, deposit:0, rating:4.7, reviews:33, cat:'공구', note:'전구 갈 때 딱 좋아요. 1층 현관에서 드려요.' },
  { id:'pot', icon:'🍲', name:'잔치용 대형 냄비', owner:'정미경 님', dist:'350m · 송현동', price:2000, deposit:5000, rating:4.9, reviews:18, cat:'생활', note:'20인분까지 가능해요. 잔치·제사 때 많이 빌려 가세요.' },
  { id:'carrier', icon:'🧳', name:'여행 캐리어 28인치', owner:'오세훈 님', dist:'720m · 송현동', price:4000, deposit:20000, rating:4.6, reviews:9, cat:'생활', note:'바퀴 상태 좋아요. 여행 다녀오시면 빌려 드려요.' }
];

const PAST = [
  { date:'12월 3일 (목)', title:'장보기 — 우유·계란·감기약', amount:14900, helper:'김미숙', rating:5 },
  { date:'11월 27일 (금)', title:'병원 동행 — 동구 보건소', amount:45000, helper:'최영수', rating:5 },
  { date:'11월 19일 (목)', title:'관공서 — 주민센터 등본', amount:15000, helper:'박정자', rating:4 },
  { date:'11월 12일 (목)', title:'약국 — 혈압약 받아오기', amount:6000, helper:'김미숙', rating:5 }
];

const CAT = {
  grocery:  { label:'장보기', icon:'🛒', action:'마트에서 장보기', fee:8000, goods:9000, helper:'김미숙', eta:'22분' },
  pharmacy: { label:'약국', icon:'💊', action:'약국에서 약 받아오기', fee:6000, goods:6000, helper:'김미숙', eta:'18분' },
  hospital: { label:'병원 동행', icon:'🏥', action:'병원 접수·진료 동행', fee:45000, goods:0, helper:'최영수', eta:'35분' },
  walk:     { label:'산책 동행', icon:'🚶', action:'동네 산책 1시간 함께 걷기', fee:20000, goods:0, helper:'김미숙', eta:'25분' },
  movie:    { label:'영화·나들이 동행', icon:'🎬', action:'영화관·나들이 함께 가기', fee:35000, goods:10000, helper:'정미경', eta:'40분' },
  market:   { label:'시장·장보기 동행', icon:'🧺', action:'전통시장 함께 장보기', fee:25000, goods:8000, helper:'최영수', eta:'30분' },
  office:   { label:'관공서', icon:'🏛️', action:'관공서 서류 받아오기', fee:15000, goods:2000, helper:'박정자', eta:'48분' },
  rent:     { label:'물건 대여', icon:'🧰', action:'동네 물건 대여', fee:3000, goods:0, helper:'박정자', eta:'25분' },
  meal:     { label:'식사 챙김', icon:'🍲', action:'식사·반찬 챙겨 드리기', fee:12000, goods:8000, helper:'정미경', eta:'30분' },
  care:     { label:'생활도움', icon:'🤝', action:'생활도움 부탁', fee:10000, goods:0, helper:'김미숙', eta:'20분' }
};

/* ---------------- 상태 ---------------- */
const state = { textSize:'normal', voice:{ sentence:'', timer:null, typing:null, rec:null, watch:null, lastError:'', micBlocked:false, hangCount:0 }, call:{ timer:null, timers:[] }, rentPeriod:1 };

const SIZE_KEY = 'iutcall.textsize';
try { state.textSize = localStorage.getItem(SIZE_KEY) || 'normal'; } catch (e) {}

/* ---------------- 공통 UI ---------------- */
function toast(msg){
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2600);
}
window.__naebiToast = toast;

function go(name){
  closeAllSheets();
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  const phone = document.getElementById('phone');
  if (phone && phone.scrollHeight > phone.clientHeight) phone.scrollTo({ top: 0, behavior: 'auto' });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function openSheet(id){
  const el = document.getElementById(id);
  if (!el) return;
  closeAllSheets();
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAllSheets(){
  $$('.sheet-wrap.open, .lightbox.open').forEach(el => el.classList.remove('open'));
  document.body.style.overflow = '';
}

function applyTextSize(v){
  state.textSize = v;
  document.documentElement.dataset.textsize = v;
  try { localStorage.setItem(SIZE_KEY, v); } catch (e) {}
  const label = v === 'normal' ? '가' : v === 'large' ? '가+' : '가++';
  $$('#sizeBtn, [data-size-toggle]').forEach(b => { b.textContent = label; });
}
function cycleTextSize(){
  const order = ['normal', 'large', 'xlarge'];
  const next = order[(order.indexOf(state.textSize) + 1) % order.length];
  applyTextSize(next);
  toast(next === 'normal' ? '글씨 크기를 기본으로 했어요' : next === 'large' ? '글씨를 크게 했어요' : '글씨를 아주 크게 했어요');
}

/* ---------------- 시연용 접수 현황 ---------------- */
function updateOngoing(title, helper, eta, icon){
  const card = $('#ongoingCard');
  if (!card) return;
  if (icon){ const ic = $('.ongoing-ico', card); if (ic) ic.textContent = icon; }
  $('.ongoing-txt b', card).textContent = title;
  $('.ongoing-txt small', card).textContent = helper;
  $('.eta-pill', card).textContent = eta;
  $('.ongoing-foot span', card).textContent = '도우미가 출발했어요';
  $('.bar i', card).style.width = '12%';
}

/* ---------------- 말로 부탁: AI 분류 ---------------- */
const ITEM_WORDS = ['우유','계란','감기약','혈압약','두부','김치','채소','과일','생수','휴지','쌀','라면','반찬','빵'];
const COMPANION_CATS = ['walk','movie','market','hospital'];

function analyze(raw){
  const t = String(raw || '').replace(/\s+/g, ' ').trim();
  const urgent = /(어지|현기|쓰러|가슴|숨이|숨쉬|호흡|숨차|통증|피가|출혈|넘어졌|떨어졌|의식|마비|말이 안|팔다리|고열|39도|응급|119|구급)/.test(t);

  let cat = 'care';
  if (/(빌리|빌릴|대여|휠체어|드릴|사다리|카시트|냄비|캐리어)/.test(t)) cat = 'rent';
  else if (/(산책|걷|걸어|공원|바람\s*쐬)/.test(t)) cat = 'walk';
  else if (/(영화|나들이|전시|구경|외출)/.test(t)) cat = 'movie';
  else if (/(시장|장\s*보러|장보러)/.test(t)) cat = 'market';
  else if (/(약국|감기약|혈압약|처방|소화제|연고|약\b|약 좀|약을)/.test(t)) cat = 'pharmacy';
  else if (/(병원|진료|접수|검사|보건소|의원|치과|동행)/.test(t)) cat = 'hospital';
  else if (/(주민센터|등본|서류|민원|관공서|인감|증명서|행정복지)/.test(t)) cat = 'office';
  else if (/(반찬|식사|죽|밥 좀|끼니)/.test(t)) cat = 'meal';
  else if (/(장보|장 좀|우유|계란|마트|채소|과일|사다|생필품)/.test(t)) cat = 'grocery';
  else if (/(청소|빨래|설거지|정리)/.test(t)) cat = 'care';

  /* 언제 */
  let when = '오늘 오후 3시까지';
  const hh = t.match(/(오전|오후)?\s*(\d{1,2})\s*시/);
  if (/지금|당장|급해|급히|바로/.test(t)) when = '지금 바로 · 30분 안';
  else if (/내일/.test(t)) when = '내일 오전 10시';
  else if (/모레/.test(t)) when = '모레 오전 10시';
  else if (hh) when = `오늘 ${hh[1] || '오후'} ${hh[2]}시`;
  else if (/저녁/.test(t)) when = '오늘 저녁 6시';
  else if (/아침/.test(t)) when = '내일 아침 8시';
  else if (/오늘/.test(t)) when = '오늘 오후 3시까지';

  /* 예산 */
  let budget;
  const man = t.match(/(\d+)\s*만\s*원/);
  const wonM = t.match(/([\d,]{2,})\s*원/);
  if (man) budget = won(Number(man[1]) * 10000) + ' 이내';
  else if (wonM) budget = won(Number(wonM[1].replace(/,/g, ''))) + ' 이내';
  else budget = won(CAT[cat].fee + CAT[cat].goods) + ' 예상 (실비 별도)';

  /* 주의 */
  const cautions = [];
  if (/계단|3층|4층|5층|엘리베이터 없/.test(t)) cautions.push('계단 이용');
  if (/문 앞|현관|벨|경비실/.test(t)) cautions.push('문 앞에 두고 벨');
  if (/개|강아지|반려/.test(t)) cautions.push('반려견 있음');
  if (/알레르기/.test(t)) cautions.push('알레르기 있음');
  if (/휠체어|거동|지팡이/.test(t)) cautions.push('거동이 불편함');
  if (cautions.length === 0) cautions.push(COMPANION_CATS.includes(cat) ? '집 앞 마중 · 가족에게 알림' : '문 앞에 두고 벨 눌러 주세요');

  /* 무엇을 */
  const found = ITEM_WORDS.filter(w => t.includes(w));
  const what = CAT[cat].action + (found.length ? ` (${found.slice(0, 3).join('·')})` : '');

  return {
    text: t, cat, urgent,
    what, when, budget,
    caution: cautions.join(' · '),
    conf: cat === 'care' ? 88 : 96,
    fee: CAT[cat].fee, goods: CAT[cat].goods,
    helper: CAT[cat].helper, eta: CAT[cat].eta
  };
}

/* ---------------- 말로 부탁: 단계 ---------------- */
function voiceStep(name){
  $$('#voiceFlow .vstep').forEach(s => s.classList.toggle('active', s.dataset.step === name));
  $('#voiceFlow').scrollTop = 0;
}

function resetVoice(){
  clearTimeout(state.voice.timer);
  clearTimeout(state.voice.watch);
  clearInterval(state.voice.typing);
  voiceStep('listen');
  $('#heardBox').hidden = true;
  $('#heardText').textContent = '';
  $('#micState').textContent = '눌러서 말하기';
  $('#micBtn').classList.remove('listening');
  $('.mic-wrap').classList.remove('live');
  $('#typeInput').value = '';
}

function openVoice(autoListen){
  resetVoice();
  $('#voiceFlow').classList.add('open');
  document.body.style.overflow = 'hidden';
  /* 홈 맨 앞의 큰 버튼으로 열었으면 바로 듣기 시작한다 */
  if (autoListen){
    clearTimeout(state.voice.timer);
    state.voice.timer = setTimeout(() => {
      const flow = $('#voiceFlow');
      const step = $('#voiceFlow .vstep.active');
      if (!flow || !flow.classList.contains('open')) return;
      if (!step || step.dataset.step !== 'listen') return;
      if (!$('#micBtn') || $('#micBtn').classList.contains('listening')) return;
      listen();
    }, 460);
  }
}
function closeVoice(){
  clearTimeout(state.voice.timer);
  clearTimeout(state.voice.watch);
  clearInterval(state.voice.typing);
  /* 듣고 있는 중에 창을 닫으면 마이크도 함께 끈다 */
  const rec = state.voice.rec;
  state.voice.rec = null;
  try { if (rec) rec.abort(); } catch (e) {}
  micOffUi();
  $('#voiceFlow').classList.remove('open');
  document.body.style.overflow = '';
}

function typeOut(el, text, done){
  el.textContent = '';
  let i = 0;
  clearInterval(state.voice.typing);
  state.voice.typing = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length){
      clearInterval(state.voice.typing);
      if (done) done();
    }
  }, 42);
}

/* 마이크: 브라우저 음성인식이 되면 그대로 받아 적고,
   안 되는 화면(미지원·권한 거부·오류)에서는 예시로 대신 들려 드린다. 어떤 경우에도 화면이 멈추지 않게. */
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

function micOnUi(){
  const mic = $('#micBtn');
  if (mic) mic.classList.add('listening');
  const wrap = $('.mic-wrap');
  if (wrap) wrap.classList.add('live');
  $('#micState').textContent = '듣고 있어요… 말씀하세요';
  $('#heardBox').hidden = false;
  $('#heardText').textContent = '';
}
function micOffUi(){
  const mic = $('#micBtn');
  if (mic) mic.classList.remove('listening');
  const wrap = $('.mic-wrap');
  if (wrap) wrap.classList.remove('live');
  /* 아무 말도 못 들었으면 빈 '들린 말' 칸은 접어 둔다 */
  const box = $('#heardBox');
  const txt = $('#heardText');
  if (box && txt && !txt.textContent.trim()) box.hidden = true;
}
function setVoiceHint(msg){
  const el = $('#voiceHint');
  if (el && msg) el.textContent = msg;
}

function simulateListen(){
  clearTimeout(state.voice.timer);
  state.voice.timer = setTimeout(() => {
    finishListen(pick(['감기약 좀 사다 줘', '우유랑 계란 사다 줘', '혼자 있는데 너무 어지러워요']));
  }, 2300);
}

function listen(){
  const mic = $('#micBtn');
  if (!mic || mic.classList.contains('listening')) return;
  micOnUi();

  /* 이미 마이크가 막힌 화면에서는 예시로 진행 */
  if (!SpeechRec || state.voice.micBlocked){ simulateListen(); return; }

  let rec;
  try { rec = new SpeechRec(); } catch (e) { state.voice.micBlocked = true; simulateListen(); return; }

  let heard = '';
  state.voice.rec = rec;
  rec.lang = 'ko-KR';
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  rec.onresult = ev => {
    let text = '';
    try {
      for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
    } catch (e) { text = ''; }
    text = text.trim();
    if (!text) return;
    heard = text;
    state.voice.lastError = '';
    state.voice.hangCount = 0;
    $('#heardBox').hidden = false;
    $('#heardText').textContent = text;
  };

  rec.onerror = ev => {
    if (state.voice.rec !== rec) return;
    const code = (ev && ev.error) || '';
    state.voice.lastError = code;
    if (code === 'not-allowed' || code === 'service-not-allowed'){
      state.voice.micBlocked = true;
      setVoiceHint('이 화면에서는 마이크를 쓸 수 없어요. 아래에 글로 적으시거나, 전화·카톡으로 부탁해 주세요.');
    } else if (code === 'no-speech'){
      setVoiceHint('잘 못 들었어요. 마이크를 다시 누르고 조금 크게 말씀해 주세요.');
    } else {
      setVoiceHint('말을 알아듣지 못했어요. 다시 눌러 말씀하시거나 아래에 적어 주세요.');
    }
  };

  rec.onend = () => {
    if (state.voice.rec !== rec) return;
    clearTimeout(state.voice.watch);
    micOffUi();
    if (heard){ finishListen(heard); return; }
    const code = state.voice.lastError;
    state.voice.lastError = '';
    if (code === 'no-speech') $('#micState').textContent = '잘 못 들었어요 · 다시 눌러 주세요';
    else if (code === 'not-allowed' || code === 'service-not-allowed') $('#micState').textContent = '마이크를 쓸 수 없어요';
    else $('#micState').textContent = '다시 눌러 말씀해 주세요';
  };

  try {
    rec.start();
  } catch (e) {
    state.voice.micBlocked = true;
    simulateListen();
    return;
  }

  /* 마이크가 응답 없이 멈춰 있으면(권한 창을 그냥 닫았거나, 음성 서비스가 없는 화면)
     9초 뒤 스스로 멈추고 글·전화·카톡으로 이어지게 한다. */
  clearTimeout(state.voice.watch);
  state.voice.watch = setTimeout(() => {
    if (!mic.classList.contains('listening')) return;
    try { rec.abort(); } catch (e) {}
    micOffUi();
    state.voice.hangCount = (state.voice.hangCount || 0) + 1;
    if (state.voice.hangCount >= 2){
      state.voice.micBlocked = true;
      setVoiceHint('이 화면에서는 마이크가 잘 안 돼요. 아래에 글로 적으시거나, 전화·카톡으로 부탁해 주세요.');
      $('#micState').textContent = '글로 적어 주세요';
      const ti = $('#typeInput');
      if (ti) ti.focus();
    } else {
      setVoiceHint('마이크가 대답이 없어요. 다시 눌러 말씀하시거나 아래에 적어 주세요.');
      $('#micState').textContent = '다시 눌러 말씀해 주세요';
    }
  }, 9000);
}

function finishListen(sentence){
  clearTimeout(state.voice.timer);
  $('#micBtn').classList.remove('listening');
  $('.mic-wrap').classList.remove('live');
  $('#micState').textContent = '잘 들었어요';
  state.voice.sentence = sentence;
  $('#heardBox').hidden = false;
  typeOut($('#heardText'), sentence, () => {
    state.voice.timer = setTimeout(() => startThink(), 480);
  });
}

function startThink(){
  voiceStep('think');
  clearTimeout(state.voice.timer);
  state.voice.timer = setTimeout(() => renderResult(state.voice.sentence), 1150);
}

function renderResult(text){
  const r = analyze(text);
  const hasRentHint = r.cat === 'rent';

  if (r.urgent){
    $('#emergencyBody').innerHTML = `
      <div class="emg-head">
        <span class="emg-flag">안전 트리아지 · 응급 신호 감지</span>
        <h2>지금은 119에<br>연결하는 게 안전해요</h2>
        <p>“어지럽다”는 말씀에는 뇌졸중·저혈압 같은 응급 신호가 숨어 있을 수 있어요. 혼자 계시면 바로 전화하세요.</p>
        <div class="emg-symptoms">
          <span>갑작스러운 어지럼</span><span>가슴 통증</span><span>호흡 곤란</span><span>말이 어눌함</span><span>한쪽 마비</span>
        </div>
      </div>

      <div class="emg-btns">
        <a class="btn-119" href="tel:119"><span aria-hidden="true">📞</span> 119 구급대 연결</a>
        <a class="btn-112" href="tel:112"><span aria-hidden="true">🚓</span> 112 경찰 연결</a>
        <button class="btn-guardian" type="button" id="callGuardian"><span aria-hidden="true">💌</span> 딸(보호자)에게 지금 알리기</button>
      </div>

      <p class="emg-safe">잠깐 어지럽다가 괜찮아지셨나요?<br><button type="button" id="emgSafe">생활도움으로 접수하기</button></p>
      <div class="emg-note">AI는 병을 진단하지 않아요. 다만 위와 같은 말씀이 들리면 119를 먼저 권해 드립니다. 말씀하신 내용은 보호자에게 함께 전달돼요.</div>
    `;
    voiceStep('emergency');

    $('#callGuardian').onclick = () => toast('딸(이지은 님)에게 위치와 함께 응급 알림을 보냈어요');
    $('#emgSafe').onclick = () => renderResult('지금은 괜찮아요. 생활도움 부탁');
    return;
  }

  $('#resultBody').innerHTML = `
    <div class="sum-head">
      <span class="ai-badge">AI 접수 내용</span>
      <span class="conf">정확도 ${r.conf}%</span>
    </div>
    <p class="sum-heard">“${esc(text)}”</p>

    <div class="sum-list">
      ${[
        ['📦', '무엇을', r.what],
        ['🕒', '언제', r.when],
        ['💰', '예산', r.budget],
        ['⚠️', '주의', r.caution]
      ].map(([ico, key, val]) => `
        <div class="sum-item">
          <span class="sum-ico" aria-hidden="true">${ico}</span>
          <div class="sum-body">
            <span class="sum-label">${key}</span>
            <div class="sum-val" contenteditable="true">${esc(val)}</div>
          </div>
        </div>`).join('')}
    </div>
    <p class="sum-note">틀린 칸은 눌러서 바로 고칠 수 있어요.</p>

    <div class="helper-mini">
      <span class="avatar" aria-hidden="true">${esc(r.helper.slice(0, 1))}</span>
      <div>
        <b>${esc(r.helper)} 도우미</b>
        <small>안심검증 · ★4.9 · 송현동 420m</small>
      </div>
      <span class="eta">${r.eta}</span>
    </div>

    <div class="quote">
      <div class="quote-row"><span>도우미 수수료</span><b>${won(r.fee)}</b></div>
      <div class="quote-row"><span>물품·실비 (예상)</span><b>${r.goods ? won(r.goods) : '없음'}</b></div>
      <div class="quote-row total"><span>예상 합계</span><b>${won(r.fee + r.goods)}</b></div>
    </div>

    ${hasRentHint ? `
      <div class="xlink">
        <span aria-hidden="true">🪑</span>
        <div>
          <b>휠체어는 이웃에게 하루 3,000원에 빌려요</b>
          <small>동네 물건 대여에서 바로 신청할 수 있어요</small>
        </div>
        <button type="button" id="goRent">보기</button>
      </div>` : ''}

    <div class="step-actions">
      <button class="btn-primary" type="button" id="confirmAsk">이대로 부탁하기</button>
      <div class="row">
        <button class="btn-ghost" type="button" id="retryAsk">다시 말하기</button>
      </div>
    </div>
  `;
  voiceStep('result');

  const goRentBtn = $('#goRent');
  if (goRentBtn) goRentBtn.onclick = () => {
    closeVoice();
    go('rent');
    const f = $$('#rentFilters .chip').find(c => c.dataset.cat === '이동');
    if (f) f.click();
    toast('휠체어 대여 목록을 열었어요');
  };

  $('#retryAsk').onclick = () => { resetVoice(); };
  $('#confirmAsk').onclick = () => {
    const vals = $$('#resultBody .sum-val').map(v => v.textContent.trim());
    completeRequest({ what: vals[0] || r.what, when: vals[1] || r.when, fee: r.fee, goods: r.goods, helper: r.helper, eta: r.eta, cat: r.cat });
  };
}

/* ---------------- 접수 완료 ---------------- */
let orderSeq = 2411;
function completeRequest(info){
  const orderNo = 'A-' + (++orderSeq);
  $('#doneSub').textContent = `${info.helper || '김미숙'} 도우미에게 부탁 내용을 보냈어요.\n곧 전화드릴게요.`;
  $('#doneSub').style.whiteSpace = 'pre-line';
  $('#orderNo').textContent = '접수번호 ' + orderNo;

  const steps = $$('#track .track-step');
  steps.forEach((s, i) => s.classList.toggle('on', i === 0));
  $('#matchTxt').textContent = '찾는 중…';
  $('#etaTxt').textContent = (info.eta || '18분') + ' 후';

  voiceStep('done');

  const doneShare = $('#doneShare');
  if (doneShare) doneShare.onclick = () => openSendShare({
    item: info.what || '생활도움 부탁',
    when: info.when || '오늘 오후',
    fee: won(info.fee || 0) + ((info.goods) ? ' + 실비 ' + won(info.goods) : ''),
    helper: (info.helper || '김미숙') + ' 님'
  });

  setTimeout(() => {
    if (!steps[1]) return;
    steps[1].classList.add('on');
    $('#matchTxt').textContent = `${info.helper || '김미숙'} 도우미 배정 완료`;
  }, 1200);

  setTimeout(() => {
    if (!steps[2]) return;
    steps[2].classList.add('on');
  }, 2600);

  updateOngoing(info.what || '생활도움 부탁', (info.helper || '김미숙') + ' 도우미 · 송현동 420m', (info.eta || '18분'), (CAT[info.cat] || {}).icon);
  $('#ongoingCount').textContent = '1건';
}

/* ---------------- 서비스 시트 ---------------- */
function openService(id){
  const s = SERVICES.find(x => x.id === id);
  if (!s) return;
  const helper = s.helper || '김미숙';
  $('#svcSheetBody').innerHTML = `
    <h2 id="svcTitle">${esc(s.name)}</h2>
    <p class="sheet-sub">${esc(s.desc)}</p>

    <div class="quote">
      <div class="quote-row"><span>기본 요금 (${esc(s.unit)})</span><b>${won(s.price)}</b></div>
      <div class="quote-row"><span>${esc(s.goods)}</span><b>별도</b></div>
      <div class="quote-row total"><span>예상 합계</span><b>${won(s.price)} + 실비</b></div>
    </div>

    ${s.companion ? `<p class="cp-sheet-note">🤝 동행은 도우미가 <b>집 앞까지 마중</b> 나가 함께 이동해요. 출발·도착 사진과 위치가 가족에게 전달됩니다.</p>` : ''}

    <div class="type-alt">
      <label>언제 도와드릴까요?</label>
      <div class="filter-line" id="whenPick" style="padding:0 0 6px">
        <span class="chip on" data-when="오늘 오후 3시">오늘 오후</span>
        <span class="chip" data-when="내일 오전 10시">내일 오전</span>
        <span class="chip" data-when="내일 오후 3시">내일 오후</span>
      </div>
      <label for="svcMemo" style="margin-top:10px">${s.companion ? '어디로, 어떻게 모실까요?' : '요청하실 내용 (없으면 비워 두세요)'}</label>
      <input id="svcMemo" type="text" placeholder="${esc(s.ph || '예) 우유 1L, 계란 10구, 감기약')}" style="width:100%;font:inherit;font-size:.92rem;padding:13px 14px;border-radius:13px;border:1.5px solid var(--line)">
    </div>

    <button class="btn-primary wide" type="button" id="svcGo">이 내용으로 부탁하기</button>
    <p class="sheet-note">도우미가 도착하면 보호자에게 알림이 가고, 끝나면 사진과 영수증이 자동으로 전달돼요.</p>
  `;
  openSheet('svcSheet');

  $$('#whenPick .chip').forEach(c => c.onclick = () => {
    $$('#whenPick .chip').forEach(x => x.classList.remove('on'));
    c.classList.add('on');
  });

  $('#svcGo').onclick = () => {
    const when = ($('#whenPick .chip.on') || {}).dataset ? $('#whenPick .chip.on').dataset.when : '오늘 오후 3시';
    const memo = $('#svcMemo').value.trim();
    const rows = [
      ['무엇을', memo || s.name],
      ['언제', when],
      ['예상 요금', won(s.price) + ' + 실비'],
      ['도우미', helper + ' 님 (안심검증)']
    ];
    if (s.companion) rows.splice(2, 0, ['만날 곳', '집 앞 마중 · 함께 이동']);
    showSuccess({
      icon: s.icon,
      title: s.companion ? '동행을 접수했어요' : '부탁을 접수했어요',
      sub: `${s.name} · ${when}`,
      rows,
      note: s.companion
        ? '도우미가 집 앞으로 마중 나가요. 출발·도착 사진과 위치를 보호자(딸)에게 보내 드려요.'
        : '보호자(딸)에게 접수 알림을 보냈어요. 도우미가 출발하면 다시 알려 드릴게요.',
      shareInfo: {
        item: s.name,
        when,
        memo: memo || (s.companion ? '집 앞 마중 · 함께 이동' : ''),
        fee: won(s.price) + ' + 실비',
        helper: helper + ' 님 (안심검증)'
      }
    });
    updateOngoing(s.name, helper + ' 도우미 · 송현동 420m', '20분', s.icon);
  };
}

/* ---------------- 대여 시트 ---------------- */
function openItem(id){
  const it = ITEMS.find(x => x.id === id);
  if (!it) return;
  state.rentPeriod = 1;
  const render = () => {
    const days = state.rentPeriod;
    const rent = it.price * days;
    $('#itemSheetBody').innerHTML = `
      <div class="rent-photo" style="width:100%;height:150px;font-size:3.6rem;border-radius:18px;margin-bottom:14px">${it.icon}</div>
      <h2 id="itemTitle">${esc(it.name)}</h2>
      <p class="sheet-sub">${esc(it.owner)} · ${esc(it.dist)} · ★${it.rating} (${it.reviews})</p>
      <p class="receipt-note" style="margin-top:10px;font-size:.82rem;color:var(--ink-2)">${esc(it.note)}</p>

      <div class="type-alt">
        <label>며칠 빌리시겠어요?</label>
        <div class="filter-line" id="periodPick" style="padding:0">
          ${[1, 3, 7].map(d => `<span class="chip ${d === days ? 'on' : ''}" data-days="${d}">${d}일</span>`).join('')}
        </div>
      </div>

      <div class="quote">
        <div class="quote-row"><span>대여료 (${won(it.price)} × ${days}일)</span><b>${won(rent)}</b></div>
        <div class="quote-row"><span>보증금 (돌려받아요)</span><b>${it.deposit ? won(it.deposit) : '없음'}</b></div>
        <div class="quote-row total"><span>지금 결제</span><b>${won(rent + it.deposit)}</b></div>
      </div>

      <button class="btn-primary wide" type="button" id="rentGo">${esc(it.owner)}에게 빌리기 신청</button>
      <p class="sheet-note">이웃이 수락하면 채팅으로 만날 시간과 장소를 정해요. 물건 상태는 사진으로 남겨 서로 확인해요.</p>
    `;
    $$('#periodPick .chip').forEach(c => c.onclick = () => {
      state.rentPeriod = Number(c.dataset.days);
      render();
    });
    $('#rentGo').onclick = () => rentRequest(it, state.rentPeriod);
  };
  render();
  openSheet('itemSheet');
}

function rentRequest(it, days){
  const total = it.price * days + it.deposit;
  const body = $('#itemSheetBody');
  body.innerHTML = `
    <div class="ok-head">
      <div class="ok-ico" aria-hidden="true">${it.icon}</div>
      <h2>빌리기 신청을 보냈어요</h2>
      <p>${esc(it.owner)}에게 알림이 갔어요. 수락하면 알려 드릴게요.</p>
    </div>
    <div class="ok-detail">
      <div class="ok-row"><span>물건</span><b>${esc(it.name)}</b></div>
      <div class="ok-row"><span>기간</span><b>${days}일</b></div>
      <div class="ok-row"><span>결제 금액</span><b>${won(total)}</b></div>
      <div class="ok-row"><span>보증금</span><b>${it.deposit ? won(it.deposit) + ' (반환)' : '없음'}</b></div>
      <div class="ok-row"><span>만날 곳</span><b>송현동 1층 현관</b></div>
    </div>
    <div class="owner-msg" id="ownerMsg">
      <span class="avatar" aria-hidden="true">${esc(it.owner.slice(0, 1))}</span>
      <div><b>${esc(it.owner)}</b><p>답장을 기다리는 중…</p></div>
    </div>
    <button class="btn-ghost wide" type="button" id="rentShare" style="margin-bottom:10px">📤 시범 접수 — 카톡·문자로 보내기</button>
    <button class="btn-ghost wide" type="button" data-close>확인</button>
  `;
  $('#rentShare').onclick = () => openSendShare({
    item: '물건 대여 — ' + it.name,
    when: days + '일',
    memo: it.deposit ? '보증금 ' + won(it.deposit) + ' (반납 시 돌려받음)' : '보증금 없음',
    fee: won(total)
  });
  setTimeout(() => {
    const box = $('#ownerMsg');
    if (box) box.querySelector('p').textContent = '네, 좋아요! 오늘 저녁 7시에 1층 현관에서 만나요 😊';
  }, 1500);
}

/* ---------------- 성공 시트 ---------------- */
function showSuccess({ icon = '✅', title, sub, rows = [], note = '', shareInfo = null }){
  $('#okBody').innerHTML = `
    <div class="ok-head">
      <div class="ok-ico" aria-hidden="true">${icon}</div>
      <h2>${esc(title)}</h2>
      <p>${esc(sub)}</p>
    </div>
    <div class="ok-detail">
      ${rows.map(([k, v]) => `<div class="ok-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
    </div>
    ${note ? `<p class="ok-note">${esc(note)}</p>` : ''}
    <p class="ok-demo">이 화면은 앱 사용법을 보여 주는 <b>체험 예시</b>입니다. 실제 부탁은 <b>전화 010-3338-9730</b> 또는 <b>카카오톡 채널</b>로 받습니다.</p>
    ${shareInfo ? `<button class="btn-ghost wide" type="button" id="okShare" style="margin-bottom:10px">📤 시범 접수 — 카톡·문자로 보내기</button>` : ''}
    <button class="btn-primary wide" type="button" data-close>확인</button>
  `;
  openSheet('okSheet');
  const shareBtn = $('#okShare');
  if (shareBtn) shareBtn.onclick = () => openSendShare(shareInfo);
}

/* ---------------- 시범 접수: 성함·연락처 · 요약 복사·공유 ---------------- */
const sendState = { info: null };

function buildShareText(info){
  const i = info || {};
  const lines = ['[딱콜 AI 시범 접수]', ''];
  lines.push('항목: ' + (i.item || '시범 접수'));
  lines.push('성함: ' + (i.name || '(미기재)'));
  lines.push('연락처: ' + (i.phone || '(미기재)'));
  lines.push('날짜/메모: ' + ([i.when, i.memo].filter(Boolean).join(' · ') || '(미기재)'));
  if (i.fee) lines.push('예상 요금: ' + i.fee);
  if (i.helper) lines.push('도우미: ' + i.helper);
  lines.push('');
  lines.push('※ 시범 운영 접수입니다. 도우미 배정 전에 연락드릴게요.');
  return lines.join('\n');
}

function refreshSendText(){
  const text = buildShareText(Object.assign({}, sendState.info, {
    name: $('#sendName').value.trim(),
    phone: $('#sendPhone').value.trim()
  }));
  $('#sendText').value = text;
  $('#sendSms').setAttribute('href', 'sms:?body=' + encodeURIComponent(text));
  return text;
}

function openSendShare(info){
  sendState.info = info;
  $('#sendName').value = '';
  $('#sendPhone').value = '';
  refreshSendText();
  openSheet('sendSheet');

  $('#sendName').oninput = refreshSendText;
  $('#sendPhone').oninput = refreshSendText;

  const box = $('#sendText');

  const copyText = (text) => {
    try{
      navigator.clipboard.writeText(text).catch(() => {});
      return true;
    }catch(e){
      box.removeAttribute('readonly');
      box.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch(err){ ok = false; }
      box.setAttribute('readonly', '');
      return ok;
    }
  };

  $('#sendCopy').onclick = async () => {
    const text = $('#sendText').value;
    try{
      await navigator.clipboard.writeText(text);
      toast('복사했어요. 카톡·문자에 붙여넣어 보내세요');
    }catch(e){
      box.removeAttribute('readonly');
      box.select();
      try { document.execCommand('copy'); toast('복사했어요. 카톡·문자에 붙여넣어 보내세요'); }
      catch(err){ toast('글상자를 길게 눌러 직접 복사해 주세요'); }
      box.setAttribute('readonly', '');
    }
  };

  $('#sendKakao').onclick = () => {
    copyText($('#sendText').value);
    toast('접수 내용을 복사했어요. 채널 채팅창에 붙여넣어 보내 주세요');
  };

  $('#sendShare').onclick = async () => {
    const text = $('#sendText').value;
    if (navigator.share){
      try{ await navigator.share({ title: '딱콜 AI 시범 접수', text }); }catch(e){ /* 사용자가 취소 */ }
    } else {
      toast('이 브라우저는 공유가 안 돼요. 복사해서 붙여넣어 주세요');
    }
  };
}

/* ---------------- 지난 부탁 ---------------- */
function renderPast(){
  $('#pastList').innerHTML = PAST.map((p, i) => `
    <div class="past-item">
      <div class="past-top">
        <span class="past-date">${esc(p.date)}</span>
        <span class="past-stars">${'★'.repeat(p.rating)}${'☆'.repeat(5 - p.rating)}</span>
      </div>
      <b>${esc(p.title)}</b>
      <div class="past-meta">${esc(p.helper)} 도우미 완료</div>
      <div class="past-bottom">
        <span class="past-amount">총 ${won(p.amount)}</span>
        <button class="past-again" type="button" data-again="${i}">다시 부탁</button>
      </div>
    </div>
  `).join('');

  $$('#pastList [data-again]').forEach(btn => {
    btn.onclick = () => {
      const p = PAST[Number(btn.dataset.again)];
      showSuccess({
        icon: '🔄',
        title: '지난 부탁을 다시 접수했어요',
        sub: p.title + ' · ' + p.helper + ' 도우미',
        rows: [
          ['무엇을', p.title],
          ['언제', '지금 바로 · 30분 안'],
          ['예상 요금', won(p.amount)],
          ['도우미', p.helper + ' 님 (단골)']
        ],
        note: '전에 도와드린 도우미에게 먼저 부탁드려요. 보호자에게도 알림을 보냈습니다.'
      });
      updateOngoing(p.title, p.helper + ' 도우미 · 단골 배정', '15분', '🔄');
    };
  });
}

/* ---------------- 생활도움 목록 ---------------- */
function renderServices(group = '전체'){
  const list = group === '전체' ? SERVICES
    : SERVICES.filter(s => s.group === group || (group === '동행' && s.companion));
  $('#svcList').innerHTML = list.map(s => `
    <button class="svc-card" type="button" data-service="${s.id}">
      <span class="svc-ico" aria-hidden="true">${s.icon}</span>
      <span class="svc-txt">
        <b>${esc(s.name)}</b>
        <small>${esc(s.desc)}</small>
        <span class="svc-meta">
          ${s.tag ? `<span class="tag-mini ${s.warm ? 'warm' : ''}">${esc(s.tag)}</span>` : ''}
          <span class="tag-mini" style="color:var(--ink-3);background:#f2f4f0">${esc(s.time)}</span>
        </span>
      </span>
      <span class="svc-price">
        <b>${won(s.price)}</b>
        <small>${esc(s.unit)}</small>
      </span>
    </button>
  `).join('');
}

/* ---------------- 대여 목록 ---------------- */
function renderItems(cat = '전체'){
  const list = cat === '전체' ? ITEMS : ITEMS.filter(i => i.cat === cat);
  $('#rentList').innerHTML = list.map(it => `
    <button class="rent-card" type="button" data-item="${it.id}">
      <span class="rent-photo" aria-hidden="true">${it.icon}</span>
      <span class="rent-body">
        <b>${esc(it.name)}</b>
        <span class="rent-owner">${esc(it.owner)} · ${esc(it.dist)}</span>
        <span class="rent-stars">★ ${it.rating} <span>(${it.reviews})</span></span>
        <span class="rent-price"><b>${won(it.price)}</b><small>/ 1일</small></span>
      </span>
      <span class="rent-cta">빌리기</span>
    </button>
  `).join('');
}

/* ---------------- 통화 시연 ---------------- */
const CALL_SCRIPT = [
  { t: 600,  who: 'ai',   text: '딱콜 AI입니다. 편하게 말씀하세요.' },
  { t: 2400, who: 'user', text: '여보세요? 감기약 좀 사다 주고, 우유도 한 통…' },
  { t: 4200, who: 'ai',   text: '네, 약국에서 감기약과 우유를 사다 드릴까요?' },
  { t: 6000, who: 'user', text: '그래, 문 앞에 놓아 줘.' },
  { t: 7800, who: 'ai',   text: '오늘 오후 3시까지, 예산 15,000원으로 접수했어요. 도우미가 20분 안에 출발합니다.' }
];

function startCallSim(){
  closeAllSheets();
  const flow = $('#callFlow');
  flow.classList.add('open');
  document.body.style.overflow = 'hidden';
  $('#callLines').innerHTML = '';
  $('#callStatus').textContent = '연결 중…';
  $('#callTimer').textContent = '00:00';
  state.call.timers.forEach(clearTimeout);
  state.call.timers = [];

  let sec = 0;
  setTimeout(() => { $('#callStatus').textContent = '통화 중'; }, 500);
  state.call.timer = setInterval(() => {
    sec++;
    $('#callTimer').textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }, 1000);

  CALL_SCRIPT.forEach(line => {
    state.call.timers.push(setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'call-line ' + line.who;
      el.textContent = line.text;
      $('#callLines').appendChild(el);
      $('#callLines').scrollTop = $('#callLines').scrollHeight;
    }, line.t));
  });
}

function endCall(){
  clearInterval(state.call.timer);
  state.call.timers.forEach(clearTimeout);
  state.call.timers = [];
  $('#callFlow').classList.remove('open');
  document.body.style.overflow = '';
  showSuccess({
    icon: '📞',
    title: '전화 부탁을 접수했어요',
    sub: 'AI 상담 내용을 4칸으로 정리했어요',
    rows: [
      ['무엇을', '약국에서 감기약 + 우유 사다 주기'],
      ['언제', '오늘 오후 3시까지'],
      ['예산', '15,000원 이내'],
      ['주의', '문 앞에 두고 벨 눌러 주세요'],
      ['도우미', '김미숙 님 · 20분 후 도착']
    ],
    note: '보호자(딸)에게 접수 알림을 보냈어요.'
  });
  updateOngoing('장보기 — 감기약·우유', '김미숙 도우미 · 송현동 420m', '20분', '🛒');
}

/* ---------------- 이벤트 연결 ---------------- */
function bind(){
  document.addEventListener('click', e => {
    const goEl = e.target.closest('[data-go]');
    if (goEl){ if (goEl.tagName === 'A') e.preventDefault(); go(goEl.dataset.go); return; }

    const sheetEl = e.target.closest('[data-sheet]');
    if (sheetEl){ openSheet(sheetEl.dataset.sheet); return; }

    const closer = e.target.closest('[data-close]');
    if (closer){ closeAllSheets(); return; }

    if (e.target.closest('[data-size-toggle]') || e.target.closest('#sizeBtn')){ cycleTextSize(); return; }

    const svc = e.target.closest('[data-service]');
    if (svc){ openService(svc.dataset.service); return; }

    const item = e.target.closest('[data-item]');
    if (item){ openItem(item.dataset.item); return; }

    const doneBtn = e.target.closest('[data-done-close]');
    if (doneBtn){ closeVoice(); go('home'); return; }
  });

  const heroVoiceBtn = $('#heroVoice');
  if (heroVoiceBtn) heroVoiceBtn.onclick = () => openVoice(true);
  const openVoiceBtn = $('#openVoice');
  if (openVoiceBtn) openVoiceBtn.onclick = () => openVoice(false);
  $('#voiceClose').onclick = closeVoice;
  $('#micBtn').onclick = listen;

  $$('.ex-chip').forEach(chip => {
    chip.onclick = () => {
      resetVoice();
      $('#heardBox').hidden = false;
      $('#micState').textContent = '잘 들었어요';
      finishListen(chip.dataset.say);
    };
  });

  const sendTyped = () => {
    const v = $('#typeInput').value.trim();
    if (!v){ toast('부탁하실 내용을 적어 주세요'); return; }
    resetVoice();
    $('#heardBox').hidden = false;
    $('#micState').textContent = '잘 들었어요';
    finishListen(v);
  };
  $('#typeSend').onclick = sendTyped;
  $('#typeInput').addEventListener('keydown', e => { if (e.key === 'Enter') sendTyped(); });

  $('#simulateCall').onclick = startCallSim;
  $('#callEnd').onclick = endCall;

  $('#openPhoto').onclick = () => {
    $('#lightbox').classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  $('#sendHeart').onclick = () => toast('딸에게 “잘 챙겨 드렸어요” 안심 메시지를 보냈어요');

  $$('#rentFilters .chip').forEach(c => {
    c.onclick = () => {
      $$('#rentFilters .chip').forEach(x => x.classList.remove('on'));
      c.classList.add('on');
      renderItems(c.dataset.cat);
    };
  });

  $$('#svcFilters .chip').forEach(c => {
    c.onclick = () => {
      $$('#svcFilters .chip').forEach(x => x.classList.remove('on'));
      c.classList.add('on');
      renderServices(c.dataset.group);
    };
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape'){ closeAllSheets(); closeVoice(); }
  });
}

/* ---------------- 시작 ---------------- */
function init(){
  applyTextSize(state.textSize);
  if ($('#voiceHint')){
    $('#voiceHint').textContent = SpeechRec
      ? '마이크에 대고 말씀하시면 그대로 받아 적어요. 잘 안 되면 아래에 적으셔도 돼요.'
      : '이 화면에서는 말로 알아듣기를 예시로 보여 드려요. 예시 문장을 누르거나 아래에 적어 주세요.';
  }
  renderServices();
  renderItems();
  renderPast();
  bind();

  const mode = new URLSearchParams(location.search).get('mode');
  if (mode === 'companion' || mode === 'rent' || mode === 'report') go(mode);
  else if (mode === 'voice') openVoice();

  if ('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}
document.addEventListener('DOMContentLoaded', init);
