const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function preview(appUrl = '') {
  function element() {
    return {
      checked: true,
      setAttribute(key, value) { this[key] = value; },
      removeAttribute(key) { delete this[key]; },
      hasAttribute(key) { return Object.hasOwn(this, key); },
      addEventListener(key, fn) { this[key] = fn; },
    };
  }
  const ids = {};
  const buttons = [element(), element(), element()];
  const frame = element();
  const document = {
    getElementById(id) { return ids[id] ??= element(); },
    querySelector() { return frame; },
  };
  document.getElementById('scenes').querySelectorAll = () => buttons;
  const window = Object.assign(element(), { LUYAO_CONFIG: { appUrl } });
  const location = { hash: '' };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../site/home.js'), 'utf8'),
    { document, window, location });
  return { ids, buttons, frame, navigate(hash) { location.hash = hash; window.hashchange(); } };
}

test('every example has two distinct responses and an explicit selected state', () => {
  const { buttons, ids } = preview();
  const lines = new Set();
  for (const button of buttons) {
    button.click();
    assert.equal(button['aria-pressed'], 'true');
    assert.equal(buttons.filter(b => b['aria-pressed'] === 'true').length, 1);
    lines.add(ids.reply.textContent);
    ids.remember.checked = false;
    ids.remember.change();
    lines.add(ids.reply.textContent);
    assert.match(ids.reason.textContent, /仅参考第二次/);
    ids.remember.checked = true;
    ids.remember.change();
  }
  assert.equal(lines.size, 6);
});

test('remote frame only loads on explicit navigation and is unloaded on return', () => {
  const { frame, ids, navigate } = preview('https://example.org/app');
  assert.equal(frame.src, undefined);
  navigate('#live');
  assert.equal(frame.src, 'https://example.org/app/?__theme=light');
  assert.equal(ids.demo.hidden, true);
  navigate('#demo');
  assert.equal(frame.src, undefined);
  assert.equal(ids.demo.hidden, false);
});

test('without a backend the live link falls back to the example', () => {
  const { frame, ids, navigate } = preview();
  navigate('#live');
  assert.equal(ids['open-app'].hidden, true);
  assert.equal(ids.demo.hidden, false);
  assert.equal(frame.src, undefined);
});
