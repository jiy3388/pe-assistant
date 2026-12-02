// 학생 전용 화면: QR로 들어와 비번을 정하고 캐릭터를 꾸민다.
// QR 주소: student.html?c=1-1&n=5&k=초대코드&s=스크립트ID
(function () {
  const $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const cls = q.get('c') || '';
  const number = Number(q.get('n'));
  const invite = q.get('k') || '';
  const scriptId = q.get('s') || '';
  const API = /^[\w-]+$/.test(scriptId) ? `https://script.google.com/macros/s/${scriptId}/exec` : '';
  let pin = ''; // 메모리에만 보관(저장하지 않음)
  let me = null; // { number, avatarParts, avatar, _currentBuilderStep }

  function show(id) {
    ['st-error', 'st-register', 'st-login', 'st-main'].forEach((x) => ($(x).hidden = x !== id));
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

  function enterMain(data) {
    me = {
      number,
      avatarParts: data.avatarParts && typeof data.avatarParts.face === 'number' ? data.avatarParts : getDefaultAvatarParts(number),
      _currentBuilderStep: 0
    };
    me.avatar = buildAvatarSvgFromParts(me.avatarParts);
    $('st-nick').textContent = data.nickname || '';
    $('st-id').textContent = idLabel();
    $('st-nick-req').textContent = data.request ? `닉네임 변경 요청 중: ${data.request} (선생님 승인 대기)` : '';
    $('st-avatar').src = me.avatar;
    show('st-main');
    renderSequentialAvatarBuilder($('st-builder'), me, async (obj, finished) => {
      $('st-avatar').src = obj.avatar;
      if (!finished) return;
      say('st-save-msg', '저장하는 중…');
      try {
        await call('student_save', { pin, avatarParts: obj.avatarParts });
        say('st-save-msg', '✔ 저장했어요! 선생님 화면에 곧 보여요.', 'ok');
      } catch (e) {
        say('st-save-msg', `⚠️ ${e.message}`, 'err');
      }
    });
  }

  async function init() {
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
    const nick = $('st-reg-nick').value.trim();
    const p1 = $('st-reg-pin').value;
    const p2 = $('st-reg-pin2').value;
    if (nick.length < 2) return say('st-reg-msg', '닉네임을 2자 이상 적어 주세요.', 'err');
    if (!/^\d{4}$/.test(p1)) return say('st-reg-msg', '비번은 숫자 4자리예요.', 'err');
    if (p1 !== p2) return say('st-reg-msg', '비번 두 개가 달라요.', 'err');
    say('st-reg-msg', '만드는 중…');
    try {
      const data = await call('student_register', { pin: p1, nickname: nick });
      pin = p1;
      enterMain({ nickname: data.nickname, avatarParts: data.avatarParts, request: '' });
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

  $('st-newnick-btn').addEventListener('click', async () => {
    const nick = $('st-newnick').value.trim();
    if (nick.length < 2) return say('st-newnick-msg', '닉네임을 2자 이상 적어 주세요.', 'err');
    say('st-newnick-msg', '보내는 중…');
    try {
      const data = await call('student_nick_request', { pin, newNick: nick });
      say('st-newnick-msg', '✔ 요청을 보냈어요. 선생님이 승인하면 바뀌어요.', 'ok');
      $('st-nick-req').textContent = `닉네임 변경 요청 중: ${data.request} (선생님 승인 대기)`;
      $('st-newnick').value = '';
    } catch (e) {
      say('st-newnick-msg', `⚠️ ${e.message}`, 'err');
    }
  });

  init();
})();
