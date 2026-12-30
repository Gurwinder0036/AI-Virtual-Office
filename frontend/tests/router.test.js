import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const { NAV_ITEMS, parseHash } = await import('../assets/js/router.js');

test('NAV_ITEMS all provide string hrefs that resolve to their own route', () => {
  assert.ok(NAV_ITEMS.length >= 12);
  for (const item of NAV_ITEMS) {
    assert.equal(typeof item.href, 'string', `${item.name} href must be a string`);
    assert.ok(item.href.startsWith('/'), `${item.name} href must start with /`);
    const resolved = parseHash(`#${item.href}`);
    assert.equal(resolved.name, item.name, `#${item.href} must resolve to ${item.name}`);
  }
});

test('parseHash resolves project detail and query parameters', () => {
  const detail = parseHash('#/projects/42/tasks');
  assert.equal(detail.name, 'projectDetail');
  assert.equal(detail.params.id, 42);
  assert.equal(detail.params.tab, 'tasks');

  const comm = parseHash('#/communication?agentId=7');
  assert.equal(comm.name, 'communication');
  assert.equal(comm.params.agentId, '7');
});
