const assert = require('node:assert/strict');
const fs = require('node:fs');

global.window = {};
require('../app/chat.discussion.js');

const { syncChatDockClearance } = window.PrivateDiscussionChat.__test;
const properties = new Map();
let dockTop;
const root = {
  style: { setProperty: (name, value) => properties.set(name, value) },
  querySelector: (selector) => {
    assert.equal(selector, '.input-area');
    return { getBoundingClientRect: () => ({ top: dockTop, height: window.innerHeight - dockTop }) };
  },
};

for (const { viewport, compact, expanded } of [
  { viewport: 900, compact: 750, expanded: 630 },
  { viewport: 640, compact: 460, expanded: 390 },
]) {
  window.innerHeight = viewport;
  for (const top of [compact, expanded]) {
    dockTop = top;
    assert.equal(syncChatDockClearance(root), viewport - top);
    assert.equal(properties.get('--dpr-chat-dock-height'), `${viewport - top}px`);
  }
}

const css = fs.readFileSync(require.resolve('../app/app.css'), 'utf8');
const paddingRules = Array.from(css.matchAll(
  /#paper-chat-container\s*\{[^}]*?padding-bottom:\s*calc\(var\(--dpr-chat-dock-height,[^)]+\)\s*\+\s*var\(--dpr-chat-fade-height,[^)]+\)\s*\+\s*(\d+)px\)/g
));
assert.ok(paddingRules.length >= 2, 'desktop and mobile must reserve clearance for the dock and fade');
for (const [, extraGap] of paddingRules) assert.ok(Number(extraGap) > 0);

console.log('test_chat_dock_clearance.js: ok');
