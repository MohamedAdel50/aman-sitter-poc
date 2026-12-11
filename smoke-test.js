/*
  Smoke test for the Aman prototype.

  The app is plain browser JavaScript, so this test loads app.js into a Node VM
  with a tiny fake DOM and walks the real screens: sitter list, profile,
  booking, live session with the simulated feeds, sitter view and the update
  composer. It fails if any screen throws or comes back without its key parts.

  Run: node test/smoke.js
*/

const fs = require('fs');
const path = require('path');
const vm = require('vm');

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log('  ok   ' + name);
  } else {
    failures += 1;
    console.log('  FAIL ' + name + (detail ? ' -> ' + detail : ''));
  }
}

/* --- tiny DOM --- */

function makeElement(tag) {
  const el = {
    tagName: tag || 'div',
    innerHTML: '',
    dataset: {},
    value: '',
    textContent: '',
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    addEventListener() {},
    setAttribute() {},
    focus() {},
    closest() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getBoundingClientRect() { return { width: 320, height: 240 }; },
    getContext() { return null; }
  };
  return el;
}

const appEl = makeElement('main');
const store = {};

const handlers = {};

const documentStub = {
  getElementById(id) { return id === 'app' ? appEl : null; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  addEventListener(type, fn) { handlers[type] = fn; }
};

const localStorageStub = {
  getItem(key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
  setItem(key, value) { store[key] = String(value); },
  removeItem(key) { delete store[key]; }
};

const sandbox = {
  console,
  document: documentStub,
  localStorage: localStorageStub,
  window: { addEventListener() {}, scrollTo() {}, devicePixelRatio: 1 },
  navigator: {},
  requestAnimationFrame() { return 0; },
  cancelAnimationFrame() {},
  Math,
  Date,
  JSON,
  Number,
  String,
  Object,
  Array,
  isNaN,
  setTimeout
};

vm.createContext(sandbox);
const source = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
vm.runInContext(source, sandbox, { filename: 'app.js' });

function run(code) {
  return vm.runInContext(code, sandbox);
}

console.log('Aman prototype smoke test');
console.log('');

/* --- sitter list --- */
check('sitter list renders', appEl.innerHTML.indexOf('Find a sitter') !== -1);
check('all four sample sitters are listed', (appEl.innerHTML.match(/data-action="open-sitter"/g) || []).length === 4);
check('verified and pending badges both appear', appEl.innerHTML.indexOf('chip-verified') !== -1 && appEl.innerHTML.indexOf('chip-pending') !== -1);
check('no leftover template holes', appEl.innerHTML.indexOf('undefined') === -1 && appEl.innerHTML.indexOf('NaN') === -1);

/* --- profile + booking form --- */
run("state.sitterId = 's1'; state.screen = 'profile'; render();");
check('profile renders', appEl.innerHTML.indexOf('Verification') !== -1);
check('booking form renders', appEl.innerHTML.indexOf('id="booking-form"') !== -1);
check('estimate starts at rate x 4', appEl.innerHTML.indexOf('EGP 560') !== -1);

/* --- booking a session --- */
run(`
  state.session = {
    sitterId: 's1', date: '2026-12-12', start: '18:00', hours: 4, children: 2,
    note: 'Bedtime is 20:00', total: 560, status: 'scheduled',
    checkInAt: null, checkOutAt: null, createdAt: new Date().toISOString(), events: []
  };
  pushEvent('book', 'Booked 4h starting 18:00.');
  state.screen = 'session';
  render();
`);
check('session screen renders', appEl.innerHTML.indexOf('Session timeline') !== -1);
check('scheduled state hides the feeds', appEl.innerHTML.indexOf('Simulated feed') === -1);
check('scheduled state offers check-in', appEl.innerHTML.indexOf('data-action="demo-checkin"') !== -1);

/* --- live session --- */
run('checkIn(); render();');
check('session is active after check-in', run("state.session.status") === 'active');
check('camera wall renders four simulated feeds', (appEl.innerHTML.match(/class="feed"/g) || []).length === 4);
check('every tile is labelled simulated', (appEl.innerHTML.match(/Simulated feed/g) || []).length === 4);
check('elapsed timer is shown', appEl.innerHTML.indexOf('so far') !== -1);

/* --- updates --- */
run("pushEvent('feed', 'Bottle, 120 ml'); pushEvent('nap', 'Asleep at 19:20'); pushEvent('photo', 'Playing'); render();");
check('timeline shows the feeding', appEl.innerHTML.indexOf('Bottle, 120 ml') !== -1);
check('timeline shows the nap', appEl.innerHTML.indexOf('Asleep at 19:20') !== -1);
check('photo update is labelled simulated', appEl.innerHTML.indexOf('Simulated photo') !== -1);

/* --- escaping --- */
run("pushEvent('note', '<img src=x onerror=alert(1)>'); render();");
check('user text is escaped', appEl.innerHTML.indexOf('<img src=x') === -1 && appEl.innerHTML.indexOf('&lt;img src=x') !== -1);

/* --- the header role switch (it sits outside #app, so it must be handled) --- */
run("state.role = 'parent'; state.screen = 'session'; render();");
check('header role switch is wired up', typeof handlers.click === 'function');
handlers.click({ target: { closest: () => ({ dataset: { action: 'role', role: 'sitter' } }) } });
check('clicking Sitter in the header switches the view', appEl.innerHTML.indexOf('Your session') !== -1);

/* --- sitter view --- */
run("state.role = 'sitter'; render();");
check('sitter view renders', appEl.innerHTML.indexOf('Your session') !== -1);
check('sitter can post an update', appEl.innerHTML.indexOf('data-action="open-composer"') !== -1);
check('sitter can check out', appEl.innerHTML.indexOf('data-action="check-out"') !== -1);

/* --- composer --- */
run('ui.composer = true; ui.type = "feed"; render();');
check('composer renders with four update types', (appEl.innerHTML.match(/data-action="pick-type"/g) || []).length === 4);
check('composer is a dialog', appEl.innerHTML.indexOf('role="dialog"') !== -1);

/* --- check out --- */
run('ui.composer = false; checkOut(); render();');
check('session is ended after check-out', run("state.session.status") === 'ended');
check('check-out time is recorded', Boolean(run('state.session.checkOutAt')));
check('completed state drops the feeds', appEl.innerHTML.indexOf('Simulated feed') === -1);

/* --- persistence --- */
check('state is written to localStorage', typeof store['aman-poc-v1'] === 'string' && store['aman-poc-v1'].indexOf('ended') !== -1);

console.log('');
if (failures) {
  console.log(failures + ' check(s) failed');
  process.exit(1);
}
console.log('All checks passed');
