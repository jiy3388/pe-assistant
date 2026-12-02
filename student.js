// 학생 전용 화면: QR로 들어와 비번을 정하고 캐릭터를 꾸민다.
// QR 주소: student.html?c=1-1&n=5&k=초대코드&s=스크립트ID
(function () {
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  let cls = q.get('c') || '';
  let number = Number(q.get('n'));
  let invite = q.get('k') || '';
  const scriptId = q.get('s') || '';
  const snackId = q.get('snack') || ''; // 간식 교환 QR이면 값이 있음
  const ME_KEY = 'PE_STUDENT_ME'; // 이 폰에서 개인 QR로 들어온 적이 있으면 학급·번호·초대코드를 기억(비번은 저장 안 함)
  const API = /^[\w-]+$/.test(scriptId) ? `https://script.google.com/macros/s/${scriptId}/exec` : '';
  let pin = ''; // 메모리에만 보관(저장하지 않음)
  let me = null; // { number, avatarParts, avatar, _currentBuilderStep }

  function show(id) {
    ['st-error', 'st-register', 'st-login', 'st-main', 'st-ex-login', 'st-ex-info', 'st-ex-done'].forEach((x) => ($(x).hidden = x !== id));
  }
  function say(id, text, kind) {
    const el = $(id);
    el.textContent = text || '';
    el.className = `st-msg ${kind || ''}`;
  }
  function fail(text) {
    $('st-error-text').textContent = text;
    show('st-error');
  }
  function idLabel() {
    const [g, c] = cls.split('-').map(Number);
    return `${g}학년 ${c === 0 ? '체육탐구' : `${c}반`} ${number}번`;
  }

  async function call(action, extra) {
    if (!API) throw new Error('QR이 올바르지 않아요. 선생님께 새 QR을 받으세요.');
    let resp;
    try {
      resp = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, cls, number, k: invite, ...extra })
      });
    } catch (e) {
      throw new Error('인터넷 연결을 확인해 주세요.');
    }
    const json = await resp.json();
    if (!json.ok) {
      const err = new Error(json.error || '문제가 생겼어요.');
      err.data = json;
      throw err;
    }
    return json;
  }

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function loadCoins() {
    try {
      const r = await call('student_coins', { pin });
      $('st-coin-bal').textContent = r.balance;
      $('st-coin-list').innerHTML = r.recent.length
        ? r.recent.map((x) => `<div>${esc(x.at.slice(5, 10))} · ${esc(x.desc)} <b>${x.coins > 0 ? '+' : ''}${x.coins}</b></div>`).join('')
        : '아직 받은 코인이 없어요. 수업에 최선을 다해 봐요!';
    } catch (e) {
      /* 잔액을 못 불러와도 캐릭터 화면은 계속 쓴다 */
    }
  }

  function enterMain(data) {
    try {
      localStorage.setItem(ME_KEY, JSON.stringify({ c: cls, n: number, k: invite, s: scriptId }));
    } catch (e) {
      /* 저장이 막힌 폰이면 간식 교환 때 개인 QR을 다시 찍어야 함 */
    }
    loadCoins();
    setInterval(loadCoins, 60000);
    me = {
      number,
      avatarParts: data.avatarParts && typeof data.avatarParts.face === 'number' ? data.avatarParts : getDefaultAvatarParts(number),
      _currentBuilderStep: 0
    };
    me.avatar = buildAvatarSvgFromParts(me.avatarParts);
    $('st-nick').textContent = idLabel();
    $('st-id').textContent = '내 캐릭터';
    // 아직 저장한 캐릭터가 없으면 얼굴형만 있는 모습에서 시작한다.
    const hasSaved = !!(data.avatarParts && typeof data.avatarParts.face === 'number');
    $('st-avatar').src = hasSaved ? me.avatar : buildAvatarSvgFromParts(me.avatarParts, { stage: 0 });
    show('st-main');
    renderSequentialAvatarBuilder($('st-builder'), me, async (obj, finished) => {
      if (!finished) return;
      say('st-save-msg', '저장하는 중…');
      try {
        await call('student_save', { pin, avatarParts: obj.avatarParts });
        $('st-avatar').src = obj.avatar;
        say('st-save-msg', '✔ 저장했어요! 선생님 화면에 곧 보여요.', 'ok');
      } catch (e) {
        say('st-save-msg', `⚠️ ${e.message}`, 'err');
      }
    });
  }

  // ---- 간식 교환 (QR: student.html?snack=간식ID&s=스크립트ID) ----
  let exchangePin = '';
  let clockTimer = null;

  function startClock(el) {
    const tick = () => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, '0');
      el.textContent = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    };
    tick();
    clearInterval(clockTimer);
    clockTimer = setInterval(tick, 1000);
  }

  function exchangeInit() {
    let me = null;
    try {
      me = JSON.parse(localStorage.getItem(ME_KEY) || 'null');
    } catch (e) {
      me = null;
    }
    if (!API || !me || me.s !== scriptId || !/^\d-\d{1,2}$/.test(me.c || '') || !me.n || !me.k) {
      fail('이 폰에서 먼저 내 개인 QR(캐릭터 QR)을 한 번 찍어 들어온 뒤, 간식 QR을 다시 찍어 주세요.');
      return;
    }
    cls = me.c;
    number = Number(me.n);
    invite = me.k;
    $('st-ex-id').textContent = idLabel();
    show('st-ex-login');
  }

  function renderSnackInfo(r) {
    const s = r.snack;
    $('st-ex-name').textContent = `🍪 ${s.name}`;
    $('st-ex-price').textContent = s.price;
    $('st-ex-bal').textContent = r.balance;
    $('st-ex-today').textContent = r.todayCount;
    $('st-ex-limit').textContent = r.dailyLimit;
    $('st-ex-allergy').textContent = s.allergy ? `⚠ 알레르기 안내: ${s.allergy}` : '';
    const btn = $('st-ex-do');
    let why = '';
    if (s.stock <= 0) why = '품절이에요.';
    else if (!r.timeOk) why = `지금은 교환 시간이 아니에요. (${r.timeText})`;
    else if (r.todayCount >= r.dailyLimit) why = `하루에 ${r.dailyLimit}개까지만 바꿀 수 있어요.`;
    else if (r.balance < s.price) why = `코인이 부족해요. (${s.price - r.balance}개 더 필요)`;
    btn.disabled = !!why;
    btn.textContent = s.stock <= 0 ? '품절' : '교환하기';
    say('st-ex-msg', why, 'err');
  }

  $('st-ex-login-btn').addEventListener('click', async () => {
    const p = $('st-ex-pin').value;
    if (!/^\d{4}$/.test(p)) return say('st-ex-login-msg', '비번은 숫자 4자리예요.', 'err');
    say('st-ex-login-msg', '확인하는 중…');
    try {
      const r = await call('student_snack_info', { pin: p, snack: snackId });
      exchangePin = p;
      $('st-ex-pin').value = '';
      renderSnackInfo(r);
      show('st-ex-info');
    } catch (e) {
      say('st-ex-login-msg', `⚠️ ${e.message}`, 'err');
      $('st-ex-pin').value = '';
    }
  });
  $('st-ex-pin').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('st-ex-login-btn').click();
  });

  $('st-ex-do').addEventListener('click', async () => {
    const btn = $('st-ex-do');
    if (btn.disabled) return;
    if (!window.confirm(`${$('st-ex-name').textContent.replace('🍪 ', '')}을(를) ${$('st-ex-price').textContent}코인으로 바꿀까요?`)) return;
    btn.disabled = true; // 두 번 눌림 방지
    say('st-ex-msg', '교환하는 중…');
    try {
      const r = await call('student_exchange', { pin: exchangePin, snack: snackId });
      $('st-done-name').textContent = r.name;
      $('st-done-price').textContent = r.price;
      $('st-done-bal').textContent = r.balance;
      $('st-done-code').textContent = r.code;
      startClock($('st-done-clock'));
      show('st-ex-done');
    } catch (e) {
      try {
        renderSnackInfo(await call('student_snack_info', { pin: exchangePin, snack: snackId }));
      } catch (e2) {
        /* 무시 */
      }
      say('st-ex-msg', `⚠️ ${e.message} (결과가 불확실하면 개인 화면의 코인 내역을 확인하세요)`, 'err');
    }
  });

  async function init() {
    if (snackId) return exchangeInit();
    if (!/^\d-\d{1,2}$/.test(cls) || !number || !invite || !API) {
      fail('QR이 올바르지 않아요. 선생님께 새 QR을 받으세요.');
      return;
    }
    try {
      const st = await call('student_status');
      $('st-reg-id').textContent = idLabel();
      $('st-login-id').textContent = idLabel();
      show(st.registered ? 'st-login' : 'st-register');
    } catch (e) {
      fail(e.message);
    }
  }

  $('st-reg-btn').addEventListener('click', async () => {
    const p1 = $('st-reg-pin').value;
    const p2 = $('st-reg-pin2').value;
    if (!/^\d{4}$/.test(p1)) return say('st-reg-msg', '비번은 숫자 4자리예요.', 'err');
    if (p1 !== p2) return say('st-reg-msg', '비번 두 개가 달라요.', 'err');
    say('st-reg-msg', '만드는 중…');
    try {
      const data = await call('student_register', { pin: p1, nickname: `${number}번` });
      pin = p1;
      enterMain({ avatarParts: data.avatarParts });
    } catch (e) {
      say('st-reg-msg', `⚠️ ${e.message}`, 'err');
    }
  });

  $('st-login-btn').addEventListener('click', async () => {
    const p = $('st-login-pin').value;
    if (!/^\d{4}$/.test(p)) return say('st-login-msg', '비번은 숫자 4자리예요.', 'err');
    say('st-login-msg', '확인하는 중…');
    try {
      const data = await call('student_login', { pin: p });
      pin = p;
      $('st-login-pin').value = '';
      enterMain(data);
    } catch (e) {
      say('st-login-msg', `⚠️ ${e.message}`, 'err');
      $('st-login-pin').value = '';
    }
  });
  $('st-login-pin').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('st-login-btn').click();
  });

  init();
})();
