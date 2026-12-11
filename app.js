'use strict';

/*
  Aman - sitter care (proof of concept)

  Everything in this file is a demonstration:
  - The sitters are invented sample profiles.
  - The "camera" tiles are drawn on a canvas in the browser. No camera is opened,
    nothing is recorded, and nothing leaves the page.
  - Bookings and notes live in localStorage on the visitor's own device.
*/

const STORE_KEY = 'aman-poc-v1';

/* ------------------------------------------------------------------ icons */

const ICONS = {
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>',
  checkin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  checkout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14V3"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
  feed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5l-.6 3.2h-3.8z"/><path d="M8.4 6.2h7.2a2 2 0 0 1 2 2.1l-.7 10.6a2 2 0 0 1-2 1.9h-5.8a2 2 0 0 1-2-1.9L6.4 8.3a2 2 0 0 1 2-2.1z"/><path d="M8 13h8"/></svg>',
  nap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="12" cy="13.5" r="3.1"/><path d="M8.5 7 10 4.5h4L15.5 7"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>'
};

const TYPE_LABEL = {
  book: 'Booking',
  checkin: 'Check-in',
  checkout: 'Check-out',
  feed: 'Feeding',
  nap: 'Nap',
  photo: 'Photo update',
  note: 'Note'
};

/* ------------------------------------------------------------- mock data */

const SITTERS = [
  {
    id: 's1',
    name: 'Nadia R.',
    initials: 'NR',
    colors: ['#2f6f5e', '#1b4a3e'],
    years: 6,
    languages: 'Arabic, English',
    rate: 140,
    rating: 4.9,
    reviews: 38,
    verified: true,
    distanceKm: 2.1,
    tags: ['Infants', 'Toddlers', 'First aid'],
    bio: 'Six years looking after children aged 0-4, mostly evening and weekend work. Sleep routine and bottle feeding are what she is usually booked for.',
    checks: [
      'National ID checked (sample)',
      'Two references called (sample)',
      'First-aid certificate on file (sample)',
      'Video interview done (sample)'
    ]
  },
  {
    id: 's2',
    name: 'Mariam S.',
    initials: 'MS',
    colors: ['#8a5a34', '#5f3b1f'],
    years: 4,
    languages: 'Arabic, English, French',
    rate: 120,
    rating: 4.8,
    reviews: 24,
    verified: true,
    distanceKm: 3.4,
    tags: ['Toddlers', 'Homework help'],
    bio: 'Works with children 2-7, picks up from nursery and stays through the evening. Speaks French with the children if the family wants it.',
    checks: [
      'National ID checked (sample)',
      'One reference called (sample)',
      'Video interview done (sample)'
    ]
  },
  {
    id: 's3',
    name: 'Hala K.',
    initials: 'HK',
    colors: ['#3c4b7a', '#232f52'],
    years: 8,
    languages: 'Arabic',
    rate: 160,
    rating: 5.0,
    reviews: 52,
    verified: true,
    distanceKm: 1.2,
    tags: ['Newborns', 'Night care', 'First aid'],
    bio: 'Newborn and night care. Eight years with families in the same building, so she is used to short notice and overnight stays.',
    checks: [
      'National ID checked (sample)',
      'Three references called (sample)',
      'Paediatric first-aid certificate (sample)',
      'Video interview done (sample)'
    ]
  },
  {
    id: 's4',
    name: 'Yara M.',
    initials: 'YM',
    colors: ['#7a4062', '#4d2440'],
    years: 2,
    languages: 'Arabic, English',
    rate: 95,
    rating: 4.6,
    reviews: 11,
    verified: false,
    distanceKm: 4.0,
    tags: ['School age', 'Tutoring'],
    bio: 'Newer to the platform. Helps with school-age children, homework and dinner. Verification is still being finished, so bookings are marked as such.',
    checks: [
      'National ID checked (sample)',
      'References still being collected'
    ]
  }
];

const CAMERAS = [
  { label: 'Nursery', tint: '#7fd6b0' },
  { label: 'Living room', tint: '#9fc7e8' },
  { label: 'Play area', tint: '#e8c79f' },
  { label: 'Kitchen', tint: '#c8b6e8' }
];

/* ---------------------------------------------------------------- state */

function defaultState() {
  return { role: 'parent', screen: 'sitters', sitterId: null, session: null };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return Object.assign(defaultState(), parsed);
    }
  } catch (err) {
    /* a broken store just means we start fresh */
  }
  return defaultState();
}

let state = loadState();
let ui = { composer: false, type: 'feed' };

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (err) {
    /* private mode, quota, etc. The prototype still works in memory */
  }
}

const app = document.getElementById('app');

/* -------------------------------------------------------------- helpers */

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function uid() {
  return 'e' + Math.random().toString(36).slice(2, 9);
}

function money(n) {
  return 'EGP ' + Number(n).toLocaleString('en-EG');
}

function getSitter(id) {
  return SITTERS.find(function (s) { return s.id === id; }) || null;
}

function todayValue() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function prettyDate(value) {
  const parts = String(value || '').split('-');
  if (parts.length !== 3) return value || '';
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function clock(iso) {
  const d = iso ? new Date(iso) : new Date();
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function clockSeconds(d) {
  const t = d || new Date();
  return [t.getHours(), t.getMinutes(), t.getSeconds()]
    .map(function (n) { return String(n).padStart(2, '0'); })
    .join(':');
}

function elapsedLabel(fromIso) {
  const start = new Date(fromIso).getTime();
  if (isNaN(start)) return '';
  const mins = Math.max(0, Math.floor((Date.now() - start) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? h + 'h ' + m + 'm' : m + 'm';
}

/* --------------------------------------------------------------- render */

function render() {
  stopFeeds();
  document.querySelectorAll('.role-btn').forEach(function (b) {
    const on = b.dataset.role === state.role;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });

  let html;
  if (state.role === 'sitter') {
    html = sitterScreen();
  } else if (state.screen === 'profile') {
    html = profileScreen();
  } else if (state.screen === 'session') {
    html = sessionScreen();
  } else {
    html = sittersScreen();
  }
  html += resetLink();
  if (ui.composer) html += composer();

  app.innerHTML = html;
  if (document.querySelector('canvas.feed')) startFeeds();
  window.scrollTo(0, 0);
}

function resetLink() {
  return '<button type="button" class="reset" data-action="reset">Reset the demo data</button>';
}

/* ------------------------------------------------------- parent: sitters */

function sittersScreen() {
  const session = state.session;
  let activeCard = '';
  if (session && session.status !== 'ended') {
    const sitter = getSitter(session.sitterId);
    const chip = session.status === 'active'
      ? '<span class="chip chip-live">Live now</span>'
      : '<span class="chip">Scheduled</span>';
    activeCard =
      '<button type="button" class="sitter-card" data-action="go-session">' +
      '<span class="avatar" style="--a:' + sitter.colors[0] + ';--b:' + sitter.colors[1] + '">' + esc(sitter.initials) + '</span>' +
      '<span class="sitter-main">' +
      '<span class="sitter-name">Your session with ' + esc(sitter.name) + ' ' + chip + '</span>' +
      '<span class="sitter-meta">' + esc(prettyDate(session.date)) + ' &middot; ' + esc(session.start) + ' &middot; ' + session.hours + 'h</span>' +
      '<span class="sitter-tags">Tap to open the session view</span>' +
      '</span>' +
      '<span class="sitter-side"><span class="rate">&rsaquo;</span></span>' +
      '</button>';
  }

  const cards = SITTERS.map(function (s) {
    const badge = s.verified
      ? '<span class="chip chip-verified">Verified</span>'
      : '<span class="chip chip-pending">Verifying</span>';
    return (
      '<button type="button" class="sitter-card" data-action="open-sitter" data-id="' + s.id + '">' +
      '<span class="avatar" style="--a:' + s.colors[0] + ';--b:' + s.colors[1] + '">' + esc(s.initials) + '</span>' +
      '<span class="sitter-main">' +
      '<span class="sitter-name">' + esc(s.name) + ' ' + badge + '</span>' +
      '<span class="sitter-meta">' + s.years + ' yrs &middot; ' + esc(s.languages) + ' &middot; ' + s.distanceKm + ' km</span>' +
      '<span class="sitter-tags">' + s.tags.map(esc).join(' &middot; ') + '</span>' +
      '</span>' +
      '<span class="sitter-side">' +
      '<span class="rate">' + money(s.rate) + '</span>' +
      '<span class="per">per hour</span>' +
      '<span class="rating">&#9733; ' + s.rating.toFixed(1) + ' <span class="per">(' + s.reviews + ')</span></span>' +
      '</span>' +
      '</button>'
    );
  }).join('');

  return (
    '<div class="screen-head">' +
    '<h1>Find a sitter</h1>' +
    '<p>Sample profiles for this prototype. "Verified" means the checks listed on her profile were done, nothing more.</p>' +
    '</div>' +
    (activeCard ? '<div class="section-title">Your booking</div><div class="sitter-list">' + activeCard + '</div>' : '') +
    '<div class="section-title">' + (activeCard ? 'Other sitters' : 'Sitters near you') + '</div>' +
    '<div class="sitter-list">' + cards + '</div>'
  );
}

/* ------------------------------------------------------- parent: profile */

function profileScreen() {
  const s = getSitter(state.sitterId);
  if (!s) {
    state.screen = 'sitters';
    return sittersScreen();
  }
  const badge = s.verified
    ? '<span class="chip chip-verified">Verified</span>'
    : '<span class="chip chip-pending">Verifying</span>';

  const checks = s.checks.map(function (c, i) {
    const done = s.verified || i === 0;
    return '<li><span class="tick' + (done ? '' : ' warn') + '">' + (done ? '&#10003;' : '!') + '</span><span>' + esc(c) + '</span></li>';
  }).join('');

  return (
    '<button type="button" class="back" data-action="back">&lsaquo; All sitters</button>' +
    '<div class="card">' +
    '<div class="profile-head">' +
    '<span class="avatar lg" style="--a:' + s.colors[0] + ';--b:' + s.colors[1] + '">' + esc(s.initials) + '</span>' +
    '<div><p class="name">' + esc(s.name) + ' ' + badge + '</p>' +
    '<p class="sub">' + s.years + ' years &middot; ' + esc(s.languages) + ' &middot; ' + s.distanceKm + ' km away</p></div>' +
    '</div>' +
    '<div class="stat-row">' +
    '<div class="stat"><b>' + money(s.rate) + '</b><span>per hour</span></div>' +
    '<div class="stat"><b>&#9733; ' + s.rating.toFixed(1) + '</b><span>' + s.reviews + ' reviews</span></div>' +
    '<div class="stat"><b>' + s.years + ' yrs</b><span>experience</span></div>' +
    '</div>' +
    '<div class="prose"><p>' + esc(s.bio) + '</p>' +
    '<p class="hint">Sample profile: no real person, no real review, no real check.</p></div>' +
    '</div>' +

    '<div class="section-title">Verification</div>' +
    '<div class="card"><ul class="check-list">' + checks + '</ul></div>' +

    '<div class="section-title">Book ' + esc(s.name.split(' ')[0]) + '</div>' +
    '<form class="card form-grid" id="booking-form" novalidate>' +
    '<div class="field"><label for="b-date">Date</label>' +
    '<input id="b-date" name="date" type="date" required value="' + todayValue() + '"></div>' +
    '<div class="field"><label for="b-start">Start time</label>' +
    '<input id="b-start" name="start" type="time" required value="18:00"></div>' +
    '<div class="field"><label for="b-hours">Hours</label>' +
    '<input id="b-hours" name="hours" type="number" min="1" max="12" step="1" required value="4"></div>' +
    '<div class="field"><label for="b-children">Children</label>' +
    '<input id="b-children" name="children" type="number" min="1" max="4" step="1" required value="1"></div>' +
    '<div class="field wide"><label for="b-note">Note for the sitter (optional)</label>' +
    '<textarea id="b-note" name="note" rows="2" maxlength="300" placeholder="Bedtime, allergies, anything she should know"></textarea></div>' +
    '<div class="estimate"><span>Estimated total</span><strong data-estimate>' + money(s.rate * 4) + '</strong></div>' +
    '<div class="form-actions"><button type="submit" class="btn btn-primary btn-block">Request booking (mock)</button>' +
    '<p class="hint center">Nothing is sent anywhere. The booking stays in this browser.</p></div>' +
    '</form>'
  );
}

/* ------------------------------------------------------- parent: session */

function sessionScreen() {
  const session = state.session;
  if (!session) {
    state.screen = 'sitters';
    return sittersScreen();
  }
  const s = getSitter(session.sitterId);
  const status = session.status;

  const statusPill = status === 'active'
    ? '<span class="status active"><i class="dot"></i>Live now</span>'
    : status === 'ended'
      ? '<span class="status done">Completed</span>'
      : '<span class="status">Scheduled</span>';

  let sub;
  if (status === 'active') {
    sub = 'Checked in at ' + clock(session.checkInAt) + ' &middot; ' + esc(elapsedLabel(session.checkInAt)) + ' so far';
  } else if (status === 'ended') {
    sub = 'Checked in ' + clock(session.checkInAt) + ' &middot; checked out ' + clock(session.checkOutAt);
  } else {
    sub = esc(prettyDate(session.date)) + ' at ' + esc(session.start) + ' &middot; starts when she checks in';
  }

  let feeds = '';
  if (status === 'active') {
    feeds =
      '<div class="section-title">Room view</div>' +
      '<div class="feeds">' + CAMERAS.map(feedTile).join('') + '</div>' +
      '<p class="feed-note">Simulated placeholders drawn inside this page. No camera is connected, nothing is recorded, nothing is uploaded.</p>';
  } else if (status === 'scheduled') {
    feeds =
      '<div class="section-title">Room view</div>' +
      '<div class="card empty">The room view opens when the sitter checks in.</div>';
  }

  const events = (session.events || []).slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
  const timeline = events.length
    ? '<ol class="timeline">' + events.map(timelineItem).join('') + '</ol>'
    : '<div class="empty">Nothing logged yet.</div>';

  let actions = '';
  if (status === 'scheduled') {
    actions =
      '<div class="actions two">' +
      '<button type="button" class="btn btn-primary" data-action="demo-checkin">Simulate check-in</button>' +
      '<button type="button" class="btn btn-ghost" data-action="cancel-session">Cancel booking</button>' +
      '</div>' +
      '<p class="hint center">Or switch to the Sitter role and check in from her side.</p>';
  } else if (status === 'active') {
    actions =
      '<div class="actions two">' +
      '<button type="button" class="btn btn-ghost" data-action="role" data-role="sitter">Open sitter view</button>' +
      '<button type="button" class="btn btn-primary" data-action="demo-checkout">End session</button>' +
      '</div>';
  } else {
    actions =
      '<div class="actions">' +
      '<button type="button" class="btn btn-primary btn-block" data-action="back">Book another sitter</button>' +
      '</div>';
  }

  return (
    '<button type="button" class="back" data-action="back">&lsaquo; All sitters</button>' +
    '<div class="card">' +
    '<div class="session-head">' +
    '<div><p class="session-title">' + esc(s.name) + '</p><p class="session-sub">' + sub + '</p></div>' +
    statusPill +
    '</div>' +
    '<div class="facts">' +
    '<div class="fact"><b>' + esc(prettyDate(session.date)) + '</b><span>date</span></div>' +
    '<div class="fact"><b>' + session.hours + 'h &middot; ' + esc(session.start) + '</b><span>booked</span></div>' +
    '<div class="fact"><b>' + session.children + (session.children > 1 ? ' children' : ' child') + '</b><span>in her care</span></div>' +
    '</div>' +
    (session.note ? '<div class="prose"><p class="hint">Note to the sitter: ' + esc(session.note) + '</p></div>' : '') +
    '</div>' +
    feeds +
    '<div class="section-title">Session timeline</div>' +
    '<div class="card tl-card">' + timeline + '</div>' +
    actions
  );
}

function feedTile(cam) {
  return (
    '<div class="tile">' +
    '<canvas class="feed" data-tint="' + cam.tint + '" role="img" aria-label="Simulated view of the ' + esc(cam.label) + '"></canvas>' +
    '<div class="tile-top"><span class="tile-label">' + esc(cam.label) + '</span><span class="sim-badge">Simulated feed</span></div>' +
    '<div class="tile-bottom"><span data-feed-clock>' + clockSeconds() + '</span><span class="rec"><i></i>REC</span></div>' +
    '</div>'
  );
}

function timelineItem(ev) {
  const icon = ICONS[ev.type] || ICONS.note;
  const photo = ev.type === 'photo'
    ? '<div class="photo-card">' +
      '<span class="blob" style="width:72px;height:72px;background:rgba(255,255,255,.38);top:16%;left:14%"></span>' +
      '<span class="blob" style="width:46px;height:46px;background:rgba(255,255,255,.24);top:50%;left:48%"></span>' +
      '<span class="photo-cap">Simulated photo</span>' +
      '</div>'
    : '';
  return (
    '<li class="tl-item">' +
    '<span class="tl-icon ' + esc(ev.type) + '">' + icon + '</span>' +
    '<div class="tl-body">' +
    '<div class="tl-head"><span class="tl-type">' + esc(TYPE_LABEL[ev.type] || 'Update') + '</span>' +
    '<span class="tl-time">' + clock(ev.at) + '</span></div>' +
    (ev.text ? '<p class="tl-text">' + esc(ev.text) + '</p>' : '') +
    photo +
    '</div>' +
    '</li>'
  );
}

/* -------------------------------------------------------- sitter screen */

function sitterScreen() {
  const session = state.session;
  if (!session) {
    return (
      '<div class="screen-head"><h1>Sitter view</h1>' +
      '<p>This is the app as the sitter sees it. Nobody has booked a session yet.</p></div>' +
      '<div class="card empty">No session booked.<br>Switch to Parent, pick a sitter and request a booking.</div>' +
      '<div class="actions"><button type="button" class="btn btn-primary btn-block" data-action="role" data-role="parent">Go to the parent view</button></div>'
    );
  }

  const s = getSitter(session.sitterId);
  const status = session.status;
  const statusPill = status === 'active'
    ? '<span class="status active"><i class="dot"></i>In session</span>'
    : status === 'ended'
      ? '<span class="status done">Done</span>'
      : '<span class="status">Upcoming</span>';

  const events = (session.events || []).slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
  const timeline = events.length
    ? '<ol class="timeline">' + events.map(timelineItem).join('') + '</ol>'
    : '<div class="empty">Nothing logged yet.</div>';

  let actions = '';
  if (status === 'scheduled') {
    actions = '<div class="actions"><button type="button" class="btn btn-primary btn-block" data-action="check-in">Check in</button>' +
      '<p class="hint center">Checking in starts the session and opens the parent\'s room view.</p></div>';
  } else if (status === 'active') {
    actions = '<div class="actions"><button type="button" class="btn btn-amber btn-block" data-action="open-composer">Post an update</button>' +
      '<button type="button" class="btn btn-ghost btn-block" data-action="check-out">Check out</button></div>';
  } else {
    actions = '<div class="actions"><p class="hint center">This session is finished.</p></div>';
  }

  return (
    '<div class="screen-head"><h1>Your session</h1>' +
    '<p>Signed in as ' + esc(s.name) + ' (sample profile).</p></div>' +
    '<div class="card">' +
    '<div class="session-head">' +
    '<div><p class="session-title">' + esc(prettyDate(session.date)) + ' &middot; ' + esc(session.start) + '</p>' +
    '<p class="session-sub">' + session.hours + ' hours &middot; ' + session.children + (session.children > 1 ? ' children' : ' child') + ' &middot; ' + money(session.total) + '</p></div>' +
    statusPill +
    '</div>' +
    (session.note ? '<div class="prose"><p class="hint">From the parent: ' + esc(session.note) + '</p></div>' : '') +
    '</div>' +
    actions +
    '<div class="section-title">Session log</div>' +
    '<div class="card tl-card">' + timeline + '</div>'
  );
}

/* -------------------------------------------------------------- composer */

function composer() {
  const types = ['feed', 'nap', 'photo', 'note'];
  const buttons = types.map(function (t) {
    return '<button type="button" class="type-btn' + (ui.type === t ? ' is-active' : '') + '" data-action="pick-type" data-type="' + t + '">' +
      ICONS[t] + '<span>' + esc(TYPE_LABEL[t]) + '</span></button>';
  }).join('');

  const needsText = ui.type !== 'photo';
  const hint = ui.type === 'photo'
    ? 'A photo update posts a simulated placeholder image with your caption.'
    : 'The parent sees this in the session timeline.';

  return (
    '<div class="modal-backdrop" data-action="close-composer-bg">' +
    '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="composer-title">' +
    '<h2 id="composer-title">Post an update</h2>' +
    '<p class="sub">' + esc(hint) + '</p>' +
    '<div class="type-grid">' + buttons + '</div>' +
    '<form id="update-form">' +
    '<div class="field"><label for="u-text">' + (needsText ? 'What happened?' : 'Caption (optional)') + '</label>' +
    '<textarea id="u-text" name="text" rows="3" maxlength="240" placeholder="' +
    (ui.type === 'feed' ? 'Bottle, 120 ml, then burped' : ui.type === 'nap' ? 'Asleep at 19:20, room quiet' : ui.type === 'photo' ? 'Playing in the living room' : 'Anything the parent should know') +
    '"></textarea></div>' +
    '<div class="form-actions" style="margin-top:10px">' +
    '<button type="submit" class="btn btn-primary btn-block">Post to the timeline</button>' +
    '<button type="button" class="btn btn-ghost btn-block" data-action="close-composer">Cancel</button>' +
    '</div>' +
    '</form>' +
    '</div>' +
    '</div>'
  );
}

/* --------------------------------------------------------------- actions */

function pushEvent(type, text) {
  if (!state.session) return;
  state.session.events = state.session.events || [];
  state.session.events.push({ id: uid(), type: type, at: new Date().toISOString(), text: text || '' });
}

function checkIn() {
  if (!state.session || state.session.status !== 'scheduled') return;
  state.session.status = 'active';
  state.session.checkInAt = new Date().toISOString();
  pushEvent('checkin', 'Checked in. ' + state.session.children + (state.session.children > 1 ? ' children' : ' child') + ' in her care.');
  save();
  render();
}

function checkOut() {
  if (!state.session || state.session.status !== 'active') return;
  state.session.status = 'ended';
  state.session.checkOutAt = new Date().toISOString();
  const updates = (state.session.events || []).filter(function (e) { return e.type !== 'book' && e.type !== 'checkin' && e.type !== 'checkout'; }).length;
  pushEvent('checkout', 'Checked out after ' + elapsedLabel(state.session.checkInAt) + '. ' + updates + ' updates posted during the session.');
  save();
  render();
}

document.addEventListener('click', function (ev) {
  const target = ev.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  if (action === 'role') {
    state.role = target.dataset.role;
    if (state.role === 'parent' && state.screen === 'profile' && !state.sitterId) state.screen = 'sitters';
    save();
    render();
    return;
  }
  if (action === 'open-sitter') {
    state.sitterId = target.dataset.id;
    state.screen = 'profile';
    save();
    render();
    return;
  }
  if (action === 'go-session') {
    state.screen = 'session';
    save();
    render();
    return;
  }
  if (action === 'back') {
    state.screen = 'sitters';
    save();
    render();
    return;
  }
  if (action === 'demo-checkin' || action === 'check-in') {
    checkIn();
    if (action === 'check-in') { state.role = 'sitter'; save(); render(); }
    return;
  }
  if (action === 'demo-checkout' || action === 'check-out') {
    checkOut();
    if (action === 'check-out') { state.role = 'sitter'; save(); render(); }
    return;
  }
  if (action === 'cancel-session') {
    state.session = null;
    state.screen = 'sitters';
    save();
    render();
    return;
  }
  if (action === 'open-composer') {
    ui.composer = true;
    ui.type = 'feed';
    render();
    return;
  }
  if (action === 'close-composer' || action === 'close-composer-bg') {
    if (action === 'close-composer-bg' && ev.target !== target) return;
    ui.composer = false;
    render();
    return;
  }
  if (action === 'pick-type') {
    ui.type = target.dataset.type;
    render();
    const box = document.getElementById('u-text');
    if (box) box.focus();
    return;
  }
  if (action === 'reset') {
    state = defaultState();
    ui.composer = false;
    save();
    render();
    return;
  }
});

app.addEventListener('submit', function (ev) {
  if (ev.target.id === 'booking-form') {
    ev.preventDefault();
    const form = ev.target;
    const sitter = getSitter(state.sitterId);
    if (!sitter) return;
    const date = form.date.value || todayValue();
    const start = form.start.value || '18:00';
    const hours = Math.min(12, Math.max(1, Number(form.hours.value) || 1));
    const children = Math.min(4, Math.max(1, Number(form.children.value) || 1));
    const note = (form.note.value || '').trim().slice(0, 300);

    state.session = {
      sitterId: sitter.id,
      date: date,
      start: start,
      hours: hours,
      children: children,
      note: note,
      total: sitter.rate * hours,
      status: 'scheduled',
      checkInAt: null,
      checkOutAt: null,
      createdAt: new Date().toISOString(),
      events: []
    };
    pushEvent('book', 'Booked ' + hours + 'h starting ' + start + ' on ' + prettyDate(date) + '. Estimated total ' + money(sitter.rate * hours) + '.');
    state.screen = 'session';
    save();
    render();
    return;
  }

  if (ev.target.id === 'update-form') {
    ev.preventDefault();
    const text = (ev.target.text.value || '').trim().slice(0, 240);
    if (ui.type !== 'photo' && !text) {
      ev.target.text.focus();
      return;
    }
    if (ui.type === 'photo') {
      pushEvent('photo', text || 'Photo update from the session.');
    } else {
      pushEvent(ui.type, text);
    }
    ui.composer = false;
    save();
    render();
    return;
  }
});

app.addEventListener('input', function (ev) {
  if (ev.target.closest('#booking-form')) {
    const form = document.getElementById('booking-form');
    const sitter = getSitter(state.sitterId);
    const out = form && form.querySelector('[data-estimate]');
    if (!form || !sitter || !out) return;
    const hours = Math.min(12, Math.max(1, Number(form.hours.value) || 1));
    out.textContent = money(sitter.rate * hours);
  }
});

/* ------------------------------------------------------- simulated feeds */

let feedFrame = 0;
let feedLast = 0;

function startFeeds() {
  stopFeeds();
  const canvases = Array.prototype.slice.call(document.querySelectorAll('canvas.feed'));
  if (!canvases.length) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvases.forEach(function (c) {
    const rect = c.getBoundingClientRect();
    c.width = Math.max(2, Math.round((rect.width || 320) * dpr));
    c.height = Math.max(2, Math.round((rect.height || 240) * dpr));
  });

  function frame(t) {
    feedFrame = requestAnimationFrame(frame);
    if (t - feedLast < 130) return;
    feedLast = t;
    canvases.forEach(function (c, i) { drawFeed(c, i, t); });
    const now = clockSeconds();
    document.querySelectorAll('[data-feed-clock]').forEach(function (n) { n.textContent = now; });
  }
  feedFrame = requestAnimationFrame(frame);
}

function stopFeeds() {
  if (feedFrame) cancelAnimationFrame(feedFrame);
  feedFrame = 0;
  feedLast = 0;
}

function drawFeed(canvas, index, t) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const tint = canvas.dataset.tint || '#7fd6b0';

  ctx.fillStyle = '#0a1310';
  ctx.fillRect(0, 0, w, h);

  const cx = w * (0.5 + 0.3 * Math.sin(t / 4200 + index));
  const cy = h * (0.55 + 0.2 * Math.cos(t / 5100 + index * 1.7));
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.6);
  glow.addColorStop(0, hexToRgba(tint, 0.34));
  glow.addColorStop(1, 'rgba(10, 19, 16, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(210, 255, 230, 0.05)';
  const specks = Math.max(60, Math.round((w * h) / 1400));
  for (let n = 0; n < specks; n++) {
    ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
  }

  const scan = (t / 14) % h;
  ctx.fillStyle = 'rgba(190, 255, 215, 0.05)';
  ctx.fillRect(0, scan, w, 2);
}

function hexToRgba(hex, alpha) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return 'rgba(127, 214, 176, ' + alpha + ')';
  return 'rgba(' + parseInt(m[1], 16) + ', ' + parseInt(m[2], 16) + ', ' + parseInt(m[3], 16) + ', ' + alpha + ')';
}

/* ------------------------------------------------------------------ boot */

render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {
      /* the prototype works fine without the service worker */
    });
  });
}
