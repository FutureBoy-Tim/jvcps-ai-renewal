/* =========================================================
   JOUVENCE AI Ambassador — embeddable widget
   Usage:
     <link rel="stylesheet" href="widget.css">
     <script src="widget.js" defer
             data-jv-avatar="assets/kim-yujeong-avatar.jpg"
             data-jv-doctor="김유정 원장님"></script>
   Any element with data-jv-open opens the panel,
   data-jv-ask="질문" opens it and asks that question.
   ========================================================= */
(function () {
  'use strict';
  if (window.__JV_AMB__) return;
  window.__JV_AMB__ = true;

  var script = document.currentScript;
  if (!script) {
    var all = document.getElementsByTagName('script');
    script = all[all.length - 1];
  }
  var CFG = {
    avatar: (script && script.getAttribute('data-jv-avatar')) || 'assets/kim-yujeong-avatar.jpg',
    doctor: (script && script.getAttribute('data-jv-doctor')) || '김유정 원장님',
    hospital: 'jouvence-cheongdam',
    endpoint: '/api/leads/ambassador'
  };

  /* ---------------------------------------------------------
     Knowledge — only public, verified facts.
     (진료시간·주소·약력은 쥬벤스 공개 홈페이지/유튜브 기준)
     --------------------------------------------------------- */
  var OPENING_CHIPS = [
    '실리프팅 종류', '울쎄라 vs 튠페이스', '아이롱주사', '회복 기간',
    '상담 예약', '진료시간·위치', '비용 안내', '원장님 약력',
    '수술 전 주의사항', '눈밑지방재배치', '필러·보톡스', '유튜브 영상'
  ];

  var INTENTS = [
    {
      id: 'thread',
      label: '실리프팅',
      keys: ['실리프팅', '실루엣', '캐번', '민트', '블루로즈', '실매듭', '녹는실', '리프팅실', '실리프', '실이요'],
      answer: [
        '실리프팅은 실의 종류와 걸어주는 층에 따라 결과가 달라집니다. 쥬벤스에서는 실루엣소프트, 캐번, 민트를 주로 쓰고, 처진 방향과 피부 두께를 보고 고릅니다.',
        '· 실루엣소프트 — 얼굴 볼륨과 잔주름 개선\n· 캐번 — 팔자·V라인, 돌기로 조직을 걸어 당기는 방식\n· 민트 — 360도 돌기 구조로 당김을 오래 유지\n\n같은 실이라도 얼굴 상태에 따라 개수와 방향이 달라져서, 상담에서 직접 봐야 정확합니다.'
      ],
      chips: ['회복 기간이 궁금해요', '울쎄라랑 같이 받을 수 있나요?', '상담 예약']
    },
    {
      id: 'energy',
      label: '울쎄라·튠페이스',
      keys: ['울쎄라', '튠페이스', '슈링크', '써마지', '인모드', '고주파', '초음파', '레이저리프팅', '장비'],
      answer: [
        '울쎄라는 초음파로 더 깊은 층(SMAS)까지, 튠페이스는 고주파로 진피와 지방층을 다룹니다. 피부가 얇고 처진 편이면 울쎄라, 볼륨과 탄력이 함께 고민이면 튠페이스를 겹쳐 설계하는 편입니다.',
        '시술 직후에는 붉은 기와 당김이 1~2일 갈 수 있고, 효과는 2~3개월에 걸쳐 서서히 올라옵니다. 개인차가 커서 상담에서 피부 두께를 보고 조합을 정합니다.'
      ],
      chips: ['회복 기간이 궁금해요', '비용 안내', '상담 예약']
    },
    {
      id: 'iron',
      label: '아이롱주사',
      keys: ['아이롱', '인중', '입가', '고양이주름', '팔자', '윗입술', '주름', '세로주름'],
      answer: [
        '아이롱주사는 주름의 방향을 따라 얇게 주입해 인중·입가·고양이주름처럼 표정 따라 생기는 주름을 펴는 시술입니다. 수술이 부담스러울 때 많이 찾으시고, 쥬벤스의 시그니처로 보고 있습니다.',
        '주름 깊이에 따라 횟수가 달라지고, 필러나 다른 리프팅과 함께 설계하는 경우가 많습니다. 어떤 주름이 가장 신경 쓰이는지 말씀해 주시면 그 부분부터 안내드릴게요.'
      ],
      chips: ['회복 기간이 궁금해요', '필러도 같이 하나요?', '상담 예약']
    },
    {
      id: 'celeb',
      label: '셀럽주사·하트핏',
      keys: ['셀럽', '하트핏', '물광', '스킨부스터', '리쥬란', '피부톤', '광채'],
      answer: [
        '셀럽주사는 피부 결과 톤을 정돈하는 주사, 하트핏은 얼굴 라인을 따라 결을 잡는 리프팅입니다. 물광·윤곽 고민이면 이 두 가지를 함께 보기도 합니다.',
        '피부 상태에 따라 주기와 횟수가 달라서, 상담에서 결을 먼저 확인하고 계획을 세웁니다.'
      ],
      chips: ['아이롱주사도 궁금해요', '비용 안내', '상담 예약']
    },
    {
      id: 'petit',
      label: '필러·보톡스',
      keys: ['필러', '보톡스', '쁘띠', '사각턱', '윤곽주사', '라인핏', '큐오필', '애교필러', '입술'],
      answer: [
        '필러·보톡스는 양보다 위치가 중요합니다. 쥬벤스는 얼굴 전체 균형을 먼저 보고 부위별로 조합합니다. 라인핏·큐오필처럼 목적이 다른 제품도 상태에 맞춰 고릅니다.',
        '과하게 채우기보다 필요한 만큼만 제안하는 편이라, 상담에서 원하시는 변화를 먼저 듣고 계획을 잡습니다.'
      ],
      chips: ['상담 예약', '회복 기간이 궁금해요', '비용 안내']
    },
    {
      id: 'surgery',
      label: '눈·코 성형',
      keys: ['눈밑지방', '쌍꺼풀', '눈매교정', '코성형', '코끝', '콧볼', '윤곽', '수술', '다크서클', '지방재배치', '가슴'],
      answer: [
        '눈밑지방재배치, 쌍꺼풀, 코성형까지 상담이 많습니다. 같은 부위라도 지방 양과 피부 두께에 따라 방법이 달라서, 정면·측면 사진을 미리 보내 주시면 큰 방향부터 잡아 드릴 수 있어요.',
        '사진은 상담 접수 때 함께 전달되면 원장님이 진료 전에 먼저 확인합니다. 수술은 상담 후에 결정하셔도 됩니다.'
      ],
      chips: ['회복 기간이 궁금해요', '수술 전 주의사항', '상담 예약']
    },
    {
      id: 'recovery',
      label: '회복 기간',
      keys: ['회복', '붓기', '부기', '멍', '실밥', '화장', '세안', '샤워', '운동', '출근', '일상', '언제부터'],
      answer: [
        '부위와 범위에 따라 다르지만, 일반적으로 붓기는 3~4일째 가장 심하고 2주면 눈에 띄게 빠집니다. 실밥은 5~7일째 풀고, 화장은 그 다음 날부터, 운동은 2주 뒤부터 권합니다.',
        '리프팅이나 주사처럼 수술이 아닌 시술은 당일 세안·화장이 가능한 경우가 많고, 붉은 기가 1~2일 갈 수 있습니다. 어떤 시술을 생각하시는지 알려 주시면 더 정확히 안내드릴게요.'
      ],
      chips: ['수술 전 주의사항', '실리프팅 종류', '상담 예약']
    },
    {
      id: 'booking',
      label: '예약·상담',
      keys: ['예약', '상담', '언제', '가능', '시간', '주말', '토요일', '방문', '스케줄', '잡아'],
      answer: [
        '상담은 평일 10:00–18:30, 수요일은 20:00까지(야간진료), 토요일은 15:00까지입니다. 목요일은 정기휴진이고 일요일·공휴일도 쉽니다.',
        '이름·연락처·관심 시술·희망 시간을 남겨 주시면 접수해 두고, 확인되는 대로 연락드립니다. 첫 상담은 여유 있게 잡아 드립니다.'
      ],
      chips: ['상담 예약 접수', '진료시간·위치', '비용 안내']
    },
    {
      id: 'visit',
      label: '진료시간·위치',
      keys: ['위치', '어디', '주소', '주차', '진료시간', '오시는', '지하철', '역', '찾아', '몇시', '휴진'],
      answer: [
        '서울시 강남구 도산대로 421, 청담 JS빌딩 4층입니다. 수인분당선 압구정로데오역 4번 출구, 7호선 강남구청역 4번 출구에서 오시면 됩니다.',
        '진료시간은 월·화·금 10:00–18:30 / 수 10:00–20:00 / 토 10:00–15:00이고, 목요일과 일요일·공휴일은 휴진입니다. 주차는 방문 전 전화로 확인해 주시면 가장 정확합니다.'
      ],
      chips: ['상담 예약', '전화 걸기', '원장님 약력']
    },
    {
      id: 'price',
      label: '비용',
      keys: ['가격', '비용', '얼마', '금액', '이벤트', '할인', '견적', '패키지', '상담비', '프로모션'],
      answer: [
        '비용은 부위와 횟수, 사용하는 실·제품에 따라 달라서 화면에 정해진 금액을 적어두지 않았습니다. 상담에서 상태를 보고 필요한 만큼만 견적 드립니다.',
        '이벤트나 패키지는 시기에 따라 달라집니다. 관심 시술을 남겨 주시면 현재 기준으로 안내드릴게요.'
      ],
      chips: ['상담 예약 접수', '실리프팅 종류', '진료시간·위치']
    },
    {
      id: 'doctor',
      label: '원장님 약력',
      keys: ['경력', '약력', '전문', '학회', '원장', '소개', '이력', '유튜브', '구독'],
      answer: [
        '김유정 원장은 성형외과 전문의로, 중앙대학교 의과대학을 졸업하고 한림대학교 성심병원 성형외과 임상자문의를 지냈습니다. 대한성형외과학회·대한미용성형외과학회 정회원, 국제성형외과학회(IPRAS) 회원입니다.',
        '유튜브 ‘청담의사누나’에서 시술 기준을 영상으로도 설명하고 있어요. 영상 98편, 구독자 6.22천명입니다.'
      ],
      chips: ['유튜브 영상', '상담 예약', '실리프팅 종류']
    },
    {
      id: 'caution',
      label: '수술 전 주의사항',
      keys: ['금식', '약', '아스피린', '임신', '수유', '생리', '주의사항', '중단', '오메가', '흡연', '담배', '음주'],
      answer: [
        '수술 2주 전부터는 아스피린·혈전 용해제 계열과 오메가3·비타민E 같은 건강기능식품을 중단해 주세요. 흡연은 2주 전에 끊으시는 게 회복에 좋습니다. 수면마취가 들어가면 8시간 금식이 필요합니다.',
        '복용 중인 약이나 임신·수유 여부는 상담 때 꼭 알려 주세요. 시술 종류부터 다시 정해야 할 수 있습니다.'
      ],
      chips: ['회복 기간이 궁금해요', '상담 예약', '원장님 약력']
    }
  ];

  var FALLBACK = '그 부분은 제가 바로 답하기 어려워서 원장님께 그대로 전달드릴게요. 상담 접수에 남겨 주시면 진료 후에 확인해 드립니다.\n리프팅·주사·회복·예약·비용처럼 제가 아는 주제로 물어보시면 바로 안내드릴 수 있어요.';

  /* ---------------------------------------------------------
     State
     --------------------------------------------------------- */
  var state = {
    open: false,
    greeted: false,
    turns: 0,
    topics: [],
    lastIntent: '',
    lead: null,
    pending: false
  };

  /* ---------------------------------------------------------
     DOM
     --------------------------------------------------------- */
  var root = document.createElement('div');
  root.className = 'jv-amb';
  root.id = 'jvAmb';
  root.innerHTML = [
    '<button class="jv-launcher" type="button" aria-label="AI 원장님 상담 열기" aria-expanded="false">',
    '  <span class="jv-ring" aria-hidden="true"></span>',
    '  <img src="' + CFG.avatar + '" alt="' + CFG.doctor + ' 아바타">',
    '  <span class="jv-badge" aria-hidden="true"></span>',
    '  <span class="jv-launcher-label">' + CFG.doctor.replace('님', '') + '님께 <b>AI로 바로 묻기</b></span>',
    '</button>',
    '<section class="jv-panel" role="dialog" aria-label="AI 앰배서더 상담" aria-modal="false" aria-hidden="true">',
    '  <header class="jv-head">',
    '    <img src="' + CFG.avatar + '" alt="">',
    '    <div class="jv-head-txt">',
    '      <div class="jv-head-name">' + CFG.doctor + ' <span class="jv-ai">AI</span></div>',
    '      <div class="jv-head-status"><span class="jv-dot"></span> AI 앰배서더 · 응대 중</div>',
    '    </div>',
    '    <button class="jv-icon-btn" type="button" data-jv-min aria-label="최소화">',
    '      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    '    </button>',
    '    <button class="jv-icon-btn" type="button" data-jv-close aria-label="닫기">',
    '      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
    '    </button>',
    '  </header>',
    '  <div class="jv-body" id="jvBody" aria-live="polite" aria-relevant="additions"></div>',
    '  <div class="jv-chips" id="jvChips" role="group" aria-label="빠른 질문"></div>',
    '  <form class="jv-composer" id="jvForm" autocomplete="off">',
    '    <input id="jvInput" type="text" placeholder="궁금한 시술·예약을 물어보세요" aria-label="메시지 입력" enterkeyhint="send" maxlength="200">',
    '    <button class="jv-send" type="submit" aria-label="보내기">',
    '      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '    </button>',
    '  </form>',
    '  <div class="jv-foot">시연용 AI 앰배서더 · 실제 예약이 접수되지 않습니다</div>',
    '</section>'
  ].join('');
  document.body.appendChild(root);

  var $launcher = root.querySelector('.jv-launcher');
  var $panel = root.querySelector('.jv-panel');
  var $body = root.querySelector('#jvBody');
  var $chips = root.querySelector('#jvChips');
  var $form = root.querySelector('#jvForm');
  var $input = root.querySelector('#jvInput');

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */
  function scrollDown() {
    requestAnimationFrame(function () {
      $body.scrollTop = $body.scrollHeight;
    });
  }

  function addDateDivider() {
    var d = document.createElement('div');
    d.className = 'jv-date';
    d.textContent = '오늘 · 시연 대화';
    $body.appendChild(d);
  }

  function botBubble(text, withAvatar) {
    var wrap = document.createElement('div');
    wrap.className = 'jv-msg jv-msg--bot';
    if (withAvatar) {
      var img = document.createElement('img');
      img.className = 'jv-mini';
      img.src = CFG.avatar;
      img.alt = '';
      wrap.appendChild(img);
    } else {
      var sp = document.createElement('span');
      sp.className = 'jv-mini';
      sp.style.visibility = 'hidden';
      wrap.appendChild(sp);
    }
    var b = document.createElement('div');
    b.className = 'jv-bubble';
    b.textContent = text;
    wrap.appendChild(b);
    $body.appendChild(wrap);
    scrollDown();
    return b;
  }

  function userBubble(text) {
    var wrap = document.createElement('div');
    wrap.className = 'jv-msg jv-msg--user';
    var b = document.createElement('div');
    b.className = 'jv-bubble';
    b.textContent = text;
    wrap.appendChild(b);
    $body.appendChild(wrap);
    scrollDown();
  }

  function showTyping() {
    var wrap = document.createElement('div');
    wrap.className = 'jv-msg jv-msg--bot jv-typing-wrap';
    var img = document.createElement('img');
    img.className = 'jv-mini';
    img.src = CFG.avatar;
    img.alt = '';
    var b = document.createElement('div');
    b.className = 'jv-bubble jv-typing';
    b.innerHTML = '<i></i><i></i><i></i>';
    wrap.appendChild(img);
    wrap.appendChild(b);
    $body.appendChild(wrap);
    scrollDown();
    return wrap;
  }

  function setChips(list) {
    $chips.innerHTML = '';
    list.forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jv-chip' + (label === '상담 예약 접수' ? ' is-primary' : '');
      b.textContent = label;
      b.addEventListener('click', function () {
        if (label === '상담 예약 접수') {
          startBooking();
        } else if (label === '전화 걸기') {
          userBubble('전화 걸기');
          botBubble('대표번호 02.6204.5579 입니다. 진료 중에는 연결이 어려울 수 있어, AI 앰배서더가 먼저 접수해 두겠습니다.');
          setChips(['상담 예약 접수', '진료시간·위치', '상담 예약']);
        } else {
          ask(label);
        }
      });
      $chips.appendChild(b);
    });
    $chips.scrollLeft = 0;
  }

  function normalize(s) {
    return (s || '').toLowerCase().replace(/\s+/g, '');
  }

  function matchIntent(q) {
    var n = normalize(q);
    var best = null;
    var bestScore = 0;
    INTENTS.forEach(function (it) {
      var score = 0;
      it.keys.forEach(function (k) {
        if (n.indexOf(normalize(k)) > -1) score += k.length >= 3 ? 2 : 1;
      });
      if (score > bestScore) { bestScore = score; best = it; }
    });
    return bestScore > 0 ? best : null;
  }

  /* ---------------------------------------------------------
     Conversation
     --------------------------------------------------------- */
  function ask(text) {
    text = (text || '').trim();
    if (!text || state.pending) return;
    openPanel();
    state.turns++;
    userBubble(text);

    var it = matchIntent(text);
    state.pending = true;
    var typing = showTyping();

    setTimeout(function () {
      typing.remove();
      state.pending = false;

      if (!it) {
        botBubble(FALLBACK, true);
        setChips(['상담 예약 접수', '실리프팅 종류', '회복 기간', '진료시간·위치']);
        return;
      }
      state.lastIntent = it.label;
      if (state.topics.indexOf(it.label) === -1) state.topics.push(it.label);

      it.answer.forEach(function (t, i) {
        setTimeout(function () {
          botBubble(t, i === 0);
          if (i === it.answer.length - 1) {
            setChips(it.chips || OPENING_CHIPS.slice(0, 6));
          }
        }, i * 420);
      });
    }, 620 + Math.random() * 380);
  }

  function greet() {
    if (state.greeted) return;
    state.greeted = true;
    addDateDivider();
    botBubble('안녕하세요, ' + CFG.doctor + '입니다. 진료·수술 중에는 제가 직접, 그 외 시간에는 제 말투를 학습한 AI 앰배서더가 답변드려요.\n시술·회복·예약, 편하게 물어보세요.', true);
    setTimeout(function () {
      setChips(OPENING_CHIPS.slice(0, 6));
    }, 240);
  }

  /* ---------------------------------------------------------
     Booking
     --------------------------------------------------------- */
  var INTERESTS = [
    '실리프팅', '울쎄라 · 튠페이스', '아이롱주사 · 셀럽주사', '필러 · 보톡스 · 쁘띠',
    '눈 · 코 성형', '스킨케어 · 스킨부스터', '잘 모르겠어요 (상담 후 결정)'
  ];
  var TIMES = [
    '평일 오전 (10–12시)', '평일 오후 (14–18시)', '수요일 야간 (18–20시)',
    '토요일 오전 (10–12시)', '시간은 무관해요'
  ];

  function startBooking() {
    openPanel();
    userBubble('상담 예약 접수할게요');
    state.turns++;
    var typing = showTyping();
    setTimeout(function () {
      typing.remove();
      botBubble('네, 아래에 남겨 주세요. 접수해 두면 확인되는 대로 연락드릴게요.', true);
      renderForm();
    }, 520);
  }

  function renderForm() {
    var card = document.createElement('div');
    card.className = 'jv-card';
    card.innerHTML = [
      '<h5>간편 상담 예약</h5>',
      '<p class="jv-card-sub">시연용 폼입니다. 실제로 전송·저장되지 않습니다.</p>',
      '<div class="jv-field" data-f="name">',
      '  <label for="jvName">이름</label>',
      '  <input id="jvName" type="text" placeholder="홍길동" maxlength="20">',
      '  <span class="jv-err">이름을 두 글자 이상 입력해 주세요.</span>',
      '</div>',
      '<div class="jv-field" data-f="phone">',
      '  <label for="jvPhone">연락처</label>',
      '  <input id="jvPhone" type="tel" inputmode="tel" placeholder="010-0000-0000" maxlength="20">',
      '  <span class="jv-err">연락처를 정확히 입력해 주세요.</span>',
      '</div>',
      '<div class="jv-field">',
      '  <label for="jvInterest">관심 시술</label>',
      '  <select id="jvInterest">' + INTERESTS.map(function (v) {
        return '<option value="' + v + '">' + v + '</option>';
      }).join('') + '</select>',
      '</div>',
      '<div class="jv-field">',
      '  <label for="jvTime">희망 시간</label>',
      '  <select id="jvTime">' + TIMES.map(function (v) {
        return '<option value="' + v + '">' + v + '</option>';
      }).join('') + '</select>',
      '</div>',
      '<label class="jv-consent"><input type="checkbox" id="jvAgree"><span>상담을 위한 개인정보(이름·연락처) 수집에 동의합니다. <a href="#visit">자세히</a></span></label>',
      '<button type="button" class="jv-submit">상담 접수하기</button>',
      '<p class="jv-form-note">제출 후 닥터 세린으로 전송될 데이터를 미리 볼 수 있습니다.</p>'
    ].join('');
    $body.appendChild(card);
    scrollDown();

    var $name = card.querySelector('#jvName');
    var $phone = card.querySelector('#jvPhone');
    var $interest = card.querySelector('#jvInterest');
    var $time = card.querySelector('#jvTime');
    var $agree = card.querySelector('#jvAgree');

    card.querySelector('.jv-submit').addEventListener('click', function () {
      var ok = true;
      var nameVal = $name.value.trim();
      var phoneRaw = $phone.value.trim();
      var digits = phoneRaw.replace(/[^0-9]/g, '');

      card.querySelector('[data-f="name"]').classList.toggle('is-error', nameVal.length < 2);
      if (nameVal.length < 2) ok = false;

      var phoneOk = digits.length >= 9 && digits.length <= 11 && digits.charAt(0) === '0';
      card.querySelector('[data-f="phone"]').classList.toggle('is-error', !phoneOk);
      if (!phoneOk) ok = false;

      if (!$agree.checked) {
        $agree.parentElement.style.color = '#C0563F';
        ok = false;
      }
      if (!ok) return;

      var lead = {
        id: makeLeadId(),
        name: nameVal,
        phone: digits,
        interest: $interest.value,
        preferred: $time.value,
        at: new Date(),
        consent: true
      };
      state.lead = lead;
      card.remove();
      renderSuccess(lead);
      setChips(['진료시간·위치', '수술 전 주의사항', '원장님 약력']);
    });
  }

  function makeLeadId() {
    var d = new Date();
    var y = String(d.getFullYear()).slice(2);
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var r = String(Math.floor(1000 + Math.random() * 9000));
    return 'JV-' + y + m + day + '-' + r;
  }

  function maskPhone(p) {
    if (p.length >= 10) return p.slice(0, 3) + '-****-' + p.slice(-4);
    return p.slice(0, 3) + '-***-' + p.slice(-4);
  }

  function fmtDate(d) {
    function pad(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function buildPayload(lead) {
    return {
      source: 'ai_ambassador',
      hospital: CFG.hospital,
      lead_id: lead.id,
      submitted_at: lead.at.toISOString(),
      patient: {
        name: lead.name,
        phone: lead.phone
      },
      interest: lead.interest,
      preferred_time: lead.preferred,
      conversation: {
        turns: state.turns,
        topics: state.topics,
        last_intent: state.lastIntent || null
      },
      page: location.href,
      consent: { privacy: true, marketing: false }
    };
  }

  function renderSuccess(lead) {
    var payload = buildPayload(lead);
    var json = JSON.stringify(payload, null, 2);

    var wrap = document.createElement('div');
    wrap.className = 'jv-msg jv-msg--bot';
    var ava = document.createElement('img');
    ava.className = 'jv-mini';
    ava.src = CFG.avatar;
    ava.alt = '';
    wrap.appendChild(ava);

    var card = document.createElement('div');
    card.className = 'jv-card jv-success';
    card.innerHTML = [
      '<div class="jv-success-head">',
      '  <span class="jv-check"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3.2 3.2L13 5" stroke="#4d7a5c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>',
      '  <h5>상담 접수가 완료되었습니다</h5>',
      '</div>',
      '<div class="jv-receipt">',
      '  접수번호 <b class="jv-id">' + lead.id + '</b><br>',
      '  <b>' + escapeHtml(lead.name) + '</b> · ' + escapeHtml(maskPhone(lead.phone)) + '<br>',
      '  ' + escapeHtml(lead.interest) + ' / ' + escapeHtml(lead.preferred) + '<br>',
      '  <span style="color:#8C857C">' + fmtDate(lead.at) + ' · 시연 접수</span>',
      '</div>',
      '<button type="button" class="jv-toggle"><span class="jv-tt">닥터 세린으로 전송될 데이터 <code>POST /api/leads/ambassador</code></span>',
      '<svg class="jv-caret" width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.2"/></svg></button>',
      '<div class="jv-payload">',
      '  <div class="jv-payload-head"><span>request body · application/json</span><button type="button" class="jv-copy">복사</button></div>',
      '  <pre></pre>',
      '</div>',
      '<div class="jv-crm">',
      '  <span class="jv-crm-ava">AI</span>',
      '  <span class="jv-crm-txt"><b>' + escapeHtml(lead.name) + '</b> · ' + escapeHtml(lead.interest) + '<br>' + escapeHtml(maskPhone(lead.phone)) + ' · ' + escapeHtml(lead.preferred) + '</span>',
      '  <span class="jv-crm-badge">AI 챗 유입</span>',
      '</div>',
      '<p class="jv-crm-note">닥터 세린 상담 리스트에 이렇게 표시됩니다. (시연 미리보기)</p>'
    ].join('');

    card.querySelector('pre').textContent = json;

    var $toggle = card.querySelector('.jv-toggle');
    var $payload = card.querySelector('.jv-payload');
    $toggle.addEventListener('click', function () {
      $toggle.classList.toggle('is-open');
      $payload.classList.toggle('is-open');
      if ($payload.classList.contains('is-open')) scrollDown();
    });
    card.querySelector('.jv-copy').addEventListener('click', function () {
      var btn = card.querySelector('.jv-copy');
      var done = function () {
        btn.textContent = '복사됨';
        setTimeout(function () { btn.textContent = '복사'; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(done).catch(done);
      } else {
        done();
      }
    });

    wrap.appendChild(card);
    $body.appendChild(wrap);
    scrollDown();

    setTimeout(function () {
      botBubble('진료 시간이 아니어도 괜찮습니다. 접수 내용은 원장님이 진료 후 직접 확인합니다.', false);
      setTimeout(scrollDown, 60);
    }, 700);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ---------------------------------------------------------
     Open / close
     --------------------------------------------------------- */
  function openPanel() {
    if (state.open) return;
    state.open = true;
    root.classList.add('is-open');
    root.classList.remove('is-teased');
    $launcher.setAttribute('aria-expanded', 'true');
    $panel.setAttribute('aria-hidden', 'false');
    if (!state.greeted) greet();
    setTimeout(function () {
      if (window.innerWidth > 520) $input.focus({ preventScroll: true });
      scrollDown();
    }, 320);
  }

  function closePanel() {
    if (!state.open) return;
    state.open = false;
    root.classList.remove('is-open');
    $launcher.setAttribute('aria-expanded', 'false');
    $panel.setAttribute('aria-hidden', 'true');
    $launcher.focus({ preventScroll: true });
  }

  $launcher.addEventListener('click', openPanel);
  root.querySelector('[data-jv-close]').addEventListener('click', closePanel);
  root.querySelector('[data-jv-min]').addEventListener('click', closePanel);

  $form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $input.value.trim();
    if (!v) return;
    $input.value = '';
    ask(v);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.open) closePanel();
  });

  window.addEventListener('jv:ask', function (e) {
    if (e.detail && e.detail.question) ask(e.detail.question);
  });
  window.JVAmbassador = { open: openPanel, close: closePanel, ask: ask };

  /* triggers in page */
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-jv-open]');
    if (opener) {
      e.preventDefault();
      openPanel();
      return;
    }
    var asker = e.target.closest('[data-jv-ask]');
    if (asker) {
      e.preventDefault();
      ask(asker.getAttribute('data-jv-ask'));
    }
  });

  /* teaser */
  setTimeout(function () {
    if (!state.open) {
      root.classList.add('is-teased');
      setTimeout(function () { root.classList.remove('is-teased'); }, 6500);
    }
  }, 1800);
})();
