'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8');

function loadPlugin() {
  let definition;
  const load = new Function('window', source);
  load({ __ModuleLoader__: { load(value) { definition = value; } } });
  const React = {
    Fragment: Symbol('Fragment'),
    createElement(type, props, ...children) {
      return { type, props: props || {}, children, key: props && props.key };
    },
  };
  const module = definition.factory((name) => {
    assert.equal(name, 'react', 'the browser half may only require the React baseline');
    return React;
  });
  return { definition, module, React };
}

const { definition, module: plugin, React } = loadPlugin();
const api = plugin.__test;
const tEh = (key, params) => {
  let value = api.en[key];
  for (const [name, replacement] of Object.entries(params || {})) value = value.replaceAll('{' + name + '}', String(replacement));
  return value;
};
const tZh = (key, params) => {
  let value = api.zh[key];
  for (const [name, replacement] of Object.entries(params || {})) value = value.replaceAll('{' + name + '}', String(replacement));
  return value;
};

function summarize(id, extra) {
  return {
    id,
    title: id,
    displayTitle: id,
    updatedAt: 0,
    running: false,
    blank: false,
    retainedBy: {},
    ...(extra || {}),
  };
}

function makeList(rows) {
  return {
    ids: rows.map((row) => row.id),
    byId: Object.fromEntries(rows.map((row) => [row.id, row])),
    phase: 'ready',
  };
}

test('manifest, patch, locales, and self-contained icon meet the bundle contract', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(manifest.name, 'dsh-groups-create');
  assert.equal(manifest.version, '0.7.0');
  assert.equal(manifest.type, 'module');
  assert.equal(manifest.engines.dsh, '^0.4.0-rc.2');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dsh.client.platform, 'web');
  assert.equal(manifest.dsh.client.immediately, true);
  assert.equal(manifest.exports['./client'], './client.js');
  assert.equal(manifest.exports['./icon'], './icon.svg');
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-context-menu'));
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-layout'));
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-sidebar-right'));
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'README.en.md', 'README.zh.md', 'docs', 'screenshots.json']) {
    assert.ok(manifest.files.includes(file), 'files should list ' + file);
    assert.ok(fs.existsSync(path.join(ROOT, file)), file + ' should exist');
  }
  const patch = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8');
  assert.match(patch, /- insert:/);
  assert.match(patch, /id: session-groups/);
  assert.ok(patch.includes("name: 'dsh-groups-create'"));

  for (const locale of ['zh', 'en']) {
    const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale', locale + '.json'), 'utf8'));
    assert.ok(json.meta.title.length > 0);
    assert.ok(json.meta.description.length > 30);
    assert.equal(json.meta.detail, `docs/DETAIL.${locale}.md`, 'each locale points at its detail document');
    const detailPath = path.join(ROOT, json.meta.detail);
    assert.ok(fs.existsSync(detailPath), 'the declared detail document exists');
    const detail = fs.readFileSync(detailPath, 'utf8').trim();
    assert.equal(detail.split('\n').length, 1, 'the bundle detail document is exactly one image line');
    const match = /^!\[([^\]]+)\]\(([^)]+)\)$/.exec(detail);
    assert.ok(match && match[1].length > 8, 'the detail image has meaningful alt text');
    assert.equal(match[2], 'screenshot-1.png');
    const imagePath = path.join(ROOT, 'docs', match[2]);
    assert.ok(fs.existsSync(imagePath), 'the localized detail image sits beside its document');
    const image = fs.readFileSync(imagePath);
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'the feature image is a PNG');
    assert.ok(image.length > 256 && image.length <= 5 * 1024 * 1024);
    assert.ok(fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').includes('](docs/screenshot-1.png)'));
  }
  const screenshots = JSON.parse(fs.readFileSync(path.join(ROOT, 'screenshots.json'), 'utf8'));
  const screenshotPaths = Array.isArray(screenshots) ? screenshots : screenshots.screenshots;
  assert.equal(screenshotPaths.length, 1, 'the market declares one curated screenshot');
  assert.equal(screenshotPaths[0], 'docs/screenshot-1.png');
  assert.ok(!screenshotPaths[0].startsWith('/') && !screenshotPaths[0].split('/').includes('..'));
  assert.ok(fs.existsSync(path.join(ROOT, screenshotPaths[0])));
  const zhMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale', 'zh.json'), 'utf8'));
  assert.equal(zhMeta.meta.title, '会话分组');

  const icon = fs.readFileSync(path.join(ROOT, 'icon.svg'), 'utf8');
  assert.match(icon, /^<svg\b/);
  assert.match(icon, /width="36" height="36" viewBox="0 0 36 36"/);
  assert.ok((Buffer.byteLength(icon) <= 256 * 1024));
  assert.doesNotMatch(icon, /<script|<style|<image|foreignObject|onload=|onclick=/i);
  for (const match of icon.matchAll(/id="([^"]+)"/g)) assert.ok(icon.includes('url(#' + match[1] + ')'));
});

test('browser module registers as the sidebar shadow and requires only React', () => {
  assert.equal(definition.id, 'dsh-groups-create');
  assert.deepEqual([...plugin.inject], ['slots', 'locale', 'uiWorkspace', 'workspaces', 'contextMenus', 'layout', 'sidebarRight']);
  assert.equal(typeof plugin.apply, 'function');
  const requires = [...source.matchAll(/require\(['"]([^'"]+)['"]\)/g)].map((match) => match[1]);
  assert.deepEqual(requires, ['react']);
  assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|appendChild\s*\(/);
  assert.match(source, /name:\s*'sidebar\.workspaces',\s*\n\s*priority:\s*-1/);
});

test('session rows delegate their right-click, Shift+F10, and ellipsis menu to the native shared context menu', () => {
  assert.match(source, /const menuTarget = \{ kind: 'session', value: \{ sessionId: summary\.id, displayTitle \} \}/);
  assert.match(source, /menuBindings\.getTriggerProps\(menuTarget, \{ tabIndex: -1 \}, menuOpener\)/);
  assert.match(source, /renderFactorySlot\('contextMenu\.button', \{/);
  assert.match(source, /target: menuTarget, label: t\('session\.actionsAria'.*size: 'row', opener: menuOpener/);
  assert.match(source, /\.\.\.menuTrigger/);
  assert.match(source, /className: 'dsg-session-actions'/);
  assert.match(source, /contextMenus/);
});

test('the active main conversation reserves 25px less than the native maximum for extra breathing room on the left', () => {
  assert.ok(source.includes('[data-conversation-content][data-conversation-variant="main"][data-content-phase="active"]'));
  assert.ok(source.includes('--dsh-chat-end-reserve: calc(var(--dsh-chat-end-reserve-max) - 25px) !important;'));
  assert.ok(!source.includes('--dsh-chat-end-reserve-max:'), 'the plugin uses the shipped width axis rather than redefining its formula');
});

test('the right sidebar overlays only when its panel fits beside the full transcript column', () => {
  assert.equal(api.rightbarOverlayFits(1920, 576, 1237), true, '107px remains before the right sidebar');
  assert.equal(api.rightbarOverlayFits(1920, 864, 1237), false, 'a wide default panel would cover the transcript');
  assert.equal(api.rightbarOverlayFits(1000, 500, 484), true, '16px safety gap is enough');
  assert.equal(api.rightbarOverlayFits(1000, 501, 484), false, 'less than 16px falls back to the shipped push');
});

test('apply wraps the rightbar presentation: fits become overlay, non-fitting and fullscreen stay native, cleanup restores', () => {
  const previousDocument = globalThis.document;
  let panelWidth = 576;
  const presentation = [];
  const originalMethod = function (track, fullscreen) { presentation.push([track, fullscreen]); };
  const layout = Object.create({ openRightbar: originalMethod });
  const rightbarColumn = {};
  const frame = {
    hasAttribute(name) { return name === 'data-rightbar-collapsed'; },
    getBoundingClientRect() { return { right: 1920, width: 1920 }; },
  };
  rightbarColumn.parentElement = frame;
  const column = { getBoundingClientRect() { return { right: 1237, width: 880 }; } };
  const panel = {
    style: { getPropertyValue(name) { return name === '--dsh-sidebar-right-panel-width' ? `${panelWidth}px` : ''; } },
    closest(selector) {
      if (selector === '[hidden]') return null;
      if (selector === '[data-rightbar-col]') return rightbarColumn;
      return null;
    },
    getBoundingClientRect() { return { width: panelWidth }; },
  };
  globalThis.document = {
    querySelectorAll(selector) {
      return selector === '[data-sidebar-right-panel="push"][data-sidebar-right-open]' ? [panel] : [];
    },
    querySelector(selector) {
      return selector === '[data-conversation-variant="main"] [data-chat-flow]' ? column : null;
    },
  };
  const disposers = [];
  let rendered;
  const ctx = {
    get(name) {
      if (name === 'locale') return { register() { return () => {}; } };
      if (name === 'uiWorkspace') return { openSession() {}, startSession() {}, async unarchiveSession() {}, async pickDirectory() { return null; } };
      if (name === 'workspaces') return { create: async () => ({}), insertBefore: async () => {} };
      if (name === 'layout') return layout;
      if (name === 'sidebarRight') return { isExpanded: () => false, isFullscreen: () => false };
      throw new Error('unexpected service ' + name);
    },
    effect(setup) { const disposer = setup(); if (typeof disposer === 'function') disposers.push(disposer); return disposer; },
    slots: { inject(_key, callback) { callback(); }, register(_options, component) { rendered = component; return () => {}; } },
  };
  try {
    plugin.apply(ctx);
    assert.equal(typeof rendered, 'function');
    layout.openRightbar(true, false);
    assert.deepEqual(presentation.at(-1), [false, false], 'fitting panel becomes an overlay without a grid track');
    layout.openRightbar(true, false);
    assert.deepEqual(presentation.at(-1), [false, false], 're-reporting while overlay stays an overlay');
    panelWidth = 864;
    layout.openRightbar(true, false);
    assert.deepEqual(presentation.at(-1), [true, false], 'non-fitting panel falls back to native push');
    layout.openRightbar(true, true);
    assert.deepEqual(presentation.at(-1), [true, true], 'fullscreen keeps the native underlay track');
    assert.equal(presentation.length, 4, 'the wrapper forwards one presentation per report');
  } finally {
    for (const dispose of disposers.reverse()) dispose();
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
  assert.equal(layout.openRightbar, originalMethod, 'cleanup restores the original prototype method');
});

test('apply registers the low-priority occupant and routes injected actions to the live services', async () => {
  const calls = [];
  let forkError = null;
  let registration;
  let component;
  const disposers = [];
  const ui = {
    openSession(target) { calls.push(['open', target]); },
    startSession(workspaceId) { calls.push(['start', workspaceId]); },
    async unarchiveSession(id) { calls.push(['unarchive', id]); },
    async pickDirectory() { return nextPath; },
    async forkSession(sessionId, onCreated, options) {
      calls.push(['fork', sessionId, options && options.atSeq]);
      if (forkError !== null) throw forkError;
      if (typeof onCreated === 'function') onCreated('child-1');
      return 'child-1';
    },
  };
  let nextPath = '/picked/project';
  const workspaces = {
    async create(input) { calls.push(['create', input]); return { workspaceId: 'w9', title: 'picked-project', path: input.path }; },
    async insertBefore(workspaceId, beforeWorkspaceId) { calls.push(['reorder', workspaceId, beforeWorkspaceId]); },
    async delete(workspaceId) { calls.push(['deleteWorkspace', workspaceId]); },
  };
  const menuRegistrations = [];
  const layout = { openRightbar(track, fullscreen) { calls.push(['layout', track, fullscreen]); } };
  const sidebarRight = { isExpanded: () => false, isFullscreen: () => false };
  const ctx = {
    get(name) {
      if (name === 'locale') return { register(ns, dictionaries) { calls.push(['locale', ns, dictionaries]); return () => {}; } };
      if (name === 'uiWorkspace') return ui;
      if (name === 'workspaces') return workspaces;
      if (name === 'layout') return layout;
      if (name === 'sidebarRight') return sidebarRight;
      throw new Error('unexpected service ' + name);
    },
    effect(setup) { const disposer = setup(); if (typeof disposer === 'function') disposers.push(disposer); return disposer; },
    contextMenus: { register(contribution) { menuRegistrations.push(contribution); return () => {}; } },
    slots: {
      inject(key, callback) { assert.equal(key, 'sidebar.workspaces'); callback(); },
      register(options, render) { registration = options; component = render; return () => {}; },
    },
  };
  plugin.apply(ctx);
  assert.equal(component.name, 'SessionGroupsBrowser');
  assert.equal(registration.name, 'sidebar.workspaces');
  assert.equal(registration.priority, -1);
  assert.equal(registration.locale, 'sessionGroups');
  assert.equal(registration.children, undefined, 'the shipped workspace browser keeps ownership of its child slots');
  const localeCall = calls.find((entry) => entry[0] === 'locale');
  assert.equal(localeCall[1], 'sessionGroups');
  assert.equal(localeCall[2].zh, api.zh);
  assert.equal(localeCall[2].en, api.en);

  const actions = registration.inject();
  actions.openSession('s1');
  actions.startSession('w1');
  await actions.unarchiveSession('s1');
  await actions.insertWorkspaceBefore('w1', 'w0');
  await actions.deleteWorkspace('w1');
  const added = await actions.addWorkspace();
  assert.deepEqual(added, { workspaceId: 'w9', title: 'picked-project' });
  assert.deepEqual(calls.filter((entry) => ['open', 'start', 'unarchive', 'reorder', 'create', 'deleteWorkspace'].includes(entry[0])), [
    ['open', 's1'], ['start', 'w1'], ['unarchive', 's1'], ['reorder', 'w1', 'w0'], ['deleteWorkspace', 'w1'], ['create', { path: '/picked/project' }], ['start', 'w9'],
  ]);
  assert.equal(menuRegistrations.length, 1);
  assert.equal(menuRegistrations[0].target, 'sessionGroupsWorkspace');
  const menu = menuRegistrations[0].resolve({ workspaceId: 'w1', displayTitle: '项目一' });
  assert.equal(menu.length, 1);
  assert.equal(menu[0].danger, true);
  assert.equal(menu[0].label, api.zh['workspace.menuDelete']);
  const receivedActions = [];
  const unsubscribe = actions.subscribeWorkspaceActions((action) => { receivedActions.push(action); });
  menu[0].run();
  assert.deepEqual(receivedActions, [{ action: 'delete', workspaceId: 'w1', displayTitle: '项目一' }]);
  unsubscribe();
  menu[0].run();
  assert.equal(receivedActions.length, 1, 'a removed sidebar no longer receives delete requests');
  nextPath = null;
  assert.equal(await actions.addWorkspace(), null, 'cancelled directory picking creates nothing');
  const childId = await ui.forkSession('s1');
  assert.equal(childId, 'child-1', 'the wrapped fork still resolves the child id');
  assert.deepEqual(calls.slice(-2), [['fork', 's1', undefined], ['open', 'child-1']], 'a successful sidebar fork opens its new branch');
  const forkNotices = [];
  const unsubscribeFork = actions.subscribeForkNotice((notice) => { forkNotices.push(notice); });
  forkError = Object.assign(new Error('no completed turn'), {
    name: 'SessionForkError', rpcError: { code: 'session/fork-unavailable' },
  });
  await assert.rejects(ui.forkSession('s1'));
  assert.deepEqual(forkNotices, [{ tone: 'error', text: api.zh['fork.unavailable'] }]);
  forkError = Object.assign(new Error('needs migration'), {
    name: 'SessionForkError', rpcError: { code: 'session/migration-required' },
  });
  await assert.rejects(ui.forkSession('s1'));
  assert.equal(forkNotices.length, 1, 'native migration toast is not duplicated');
  unsubscribeFork();
  for (const dispose of disposers.reverse()) dispose();
  nextPath = '/picked/after-unload';
  assert.equal(await actions.addWorkspace(), null, 'a disposed plugin does not create or start a session');
});

test('every literal dictionary lookup exists in both languages and both dictionaries match', () => {
  assert.deepEqual(Object.keys(api.zh).sort(), Object.keys(api.en).sort());
  const lookups = new Set();
  for (const match of source.matchAll(/\bt\('([^']+)'/g)) lookups.add(match[1]);
  for (const key of lookups) {
    assert.equal(typeof api.en[key], 'string', 'missing en key ' + key);
    assert.equal(typeof api.zh[key], 'string', 'missing zh key ' + key);
  }
  for (const key of ['storage.readError', 'storage.writeError']) assert.equal(typeof api.en[key], 'string');
  for (const value of [...Object.values(api.en), ...Object.values(api.zh)]) assert.ok(value.length > 0);
});

test('empty and malformed data normalize safely; valid v1 data is sanitized', () => {
  assert.deepEqual(api.emptyData(), {
    version: 1, groupsByWorkspace: {}, assignments: {}, collapsedWorkspaces: {}, collapsedUngrouped: {}, showArchived: false,
  });
  for (const bad of [null, undefined, [], 42, { version: 2 }, { version: 1, groupsByWorkspace: [] }]) {
    assert.deepEqual(api.normalizeData(bad), api.emptyData());
  }
  const normalized = api.normalizeData({
    version: 1,
    groupsByWorkspace: {
      w1: [
        { id: 'a', name: '  Work   items ', collapsed: true },
        { id: 'a', name: 'Duplicate id' },
        { id: 'b', name: 'work items' },
        { id: 'c', name: '   ' },
        { id: 'd', name: 'X'.repeat(80), collapsed: 'yes' },
      ],
      w2: 'not-an-array',
      w3: [{ id: 'e', name: 'Other', collapsed: false }],
    },
    assignments: { s1: 'a', s2: 'b', s3: 'missing', s4: 'e' },
    collapsedWorkspaces: { w1: true, w2: false, w3: 'true' },
    collapsedUngrouped: { w1: true, w2: 1 },
    showArchived: true,
  });
  assert.deepEqual(normalized.groupsByWorkspace, {
    w1: [{ id: 'a', name: 'Work items', collapsed: true }, { id: 'd', name: 'X'.repeat(40), collapsed: false }],
    w3: [{ id: 'e', name: 'Other', collapsed: false }],
  });
  assert.deepEqual(normalized.assignments, { s1: 'a', s4: 'e' });
  assert.deepEqual(normalized.collapsedWorkspaces, { w1: true });
  assert.deepEqual(normalized.collapsedUngrouped, { w1: true });
  assert.equal(normalized.showArchived, true);
});

test('creating groups trims, enforces per-workspace names, and allows the same name elsewhere', () => {
  const empty = api.emptyData();
  assert.equal(api.addGroup(empty, 'w1', '   ', 'g1').error, 'empty');
  let created = api.addGroup(empty, 'w1', '  Feature   work  ', 'g1');
  assert.equal(created.error, null);
  assert.equal(created.groupId, 'g1');
  assert.deepEqual(created.data.groupsByWorkspace.w1, [{ id: 'g1', name: 'Feature work', collapsed: false }]);
  assert.equal(empty.groupsByWorkspace.w1, undefined, 'operations do not mutate their input');
  assert.equal(api.addGroup(created.data, 'w1', 'feature WORK', 'g2').error, 'duplicate');
  const other = api.addGroup(created.data, 'w2', 'Feature work', 'g2');
  assert.equal(other.error, null);
  const third = api.addGroup(other.data, 'w2', '另一个分组', 'g3');
  assert.equal(third.error, null);
  assert.equal(api.addGroup(third.data, 'w3', 'x', 'g1').error, 'duplicateId');
});

test('renaming updates only the target group in its workspace', () => {
  let data = api.addGroup(api.emptyData(), 'w1', 'One', 'g1').data;
  data = api.addGroup(data, 'w1', 'Two', 'g2').data;
  data = api.addGroup(data, 'w2', 'One', 'g3').data;
  assert.equal(api.renameGroup(data, 'w1', 'g1', '  ').error, 'empty');
  assert.equal(api.renameGroup(data, 'w1', 'g1', 'two').error, 'duplicate');
  assert.equal(api.renameGroup(data, 'w1', 'missing', 'X').error, 'missing');
  const caseOnly = api.renameGroup(data, 'w1', 'g1', 'ONE');
  assert.equal(caseOnly.error, null, 'changing only letter case is a valid rename, not a duplicate');
  assert.equal(caseOnly.data.groupsByWorkspace.w1[0].name, 'ONE');
  const renamed = api.renameGroup(data, 'w1', 'g1', ' Renamed ');
  assert.equal(renamed.error, null);
  assert.deepEqual(renamed.data.groupsByWorkspace.w1.map((group) => group.name), ['Renamed', 'Two']);
  assert.equal(renamed.data.groupsByWorkspace.w2[0].name, 'One');
});

test('deleting a group returns its sessions to ungrouped and leaves other groups and workspaces intact', () => {
  let data = api.addGroup(api.emptyData(), 'w1', 'Keep', 'g1').data;
  data = api.addGroup(data, 'w1', 'Remove', 'g2').data;
  data = api.addGroup(data, 'w2', 'Elsewhere', 'g3').data;
  data = api.assignSession(data, 's1', 'g2');
  data = api.assignSession(data, 's2', 'g2');
  data = api.assignSession(data, 's3', 'g1');
  data = api.assignSession(data, 's4', 'g3');
  const removed = api.removeGroup(data, 'w1', 'g2');
  assert.deepEqual(removed.groupsByWorkspace.w1.map((group) => group.id), ['g1']);
  assert.equal(removed.assignments.s1, undefined);
  assert.equal(removed.assignments.s2, undefined);
  assert.equal(removed.assignments.s3, 'g1');
  assert.equal(removed.assignments.s4, 'g3');
  assert.equal(api.removeGroup(removed, 'w1', 'g2'), removed, 'deleting again is a no-op');
  const lastRemoved = api.removeGroup(removed, 'w1', 'g1');
  assert.equal(lastRemoved.groupsByWorkspace.w1, undefined, 'empty workspace buckets are removed');
  assert.deepEqual(lastRemoved.assignments, { s4: 'g3' });
});

test('assignment accepts only existing groups and can clear or become a no-op', () => {
  let data = api.addGroup(api.emptyData(), 'w1', 'One', 'g1').data;
  data = api.assignSession(data, 's1', 'g1');
  assert.equal(data.assignments.s1, 'g1');
  assert.equal(api.assignSession(data, 's1', 'g1'), data);
  assert.equal(api.assignSession(data, 's2', 'unknown'), data);
  const cleared = api.assignSession(data, 's1', null);
  assert.deepEqual(cleared.assignments, {});
  assert.equal(api.assignSession(cleared, 's1', null), cleared);
  assert.deepEqual(cleared.groupsByWorkspace, data.groupsByWorkspace);
});

test('collapse and archive-visibility actions are immutable and idempotent', () => {
  let data = api.addGroup(api.emptyData(), 'w1', 'One', 'g1').data;
  assert.equal(data.groupsByWorkspace.w1[0].collapsed, false);
  const collapsed = api.toggleGroupCollapsed(data, 'w1', 'g1');
  assert.equal(collapsed.groupsByWorkspace.w1[0].collapsed, true);
  assert.equal(data.groupsByWorkspace.w1[0].collapsed, false);
  assert.equal(api.toggleGroupCollapsed(collapsed, 'w1', 'missing'), collapsed);
  assert.equal(api.toggleGroupCollapsed(collapsed, 'w1', 'g1').groupsByWorkspace.w1[0].collapsed, false);

  assert.equal(api.setWorkspaceCollapsed(data, 'w1', false), data);
  const workspaceCollapsed = api.setWorkspaceCollapsed(data, 'w1', true);
  assert.deepEqual(workspaceCollapsed.collapsedWorkspaces, { w1: true });
  const workspaceOpen = api.setWorkspaceCollapsed(workspaceCollapsed, 'w1', false);
  assert.deepEqual(workspaceOpen.collapsedWorkspaces, {});
  assert.equal(api.setWorkspaceCollapsed(workspaceOpen, 'w1', false), workspaceOpen);
  const ungroupedCollapsed = api.setUngroupedCollapsed(data, 'w1', true);
  assert.deepEqual(ungroupedCollapsed.collapsedUngrouped, { w1: true });
  assert.deepEqual(api.setUngroupedCollapsed(ungroupedCollapsed, 'w1', false).collapsedUngrouped, {});
  assert.equal(api.setShowArchived(data, false), data);
  assert.equal(api.setShowArchived(data, true).showArchived, true);
  assert.equal(api.setShowArchived(api.setShowArchived(data, true), true).showArchived, true);
});

test('workspace projection puts sessions in their groups, falls back to ungrouped, and hides non-list rows', () => {
  const rows = [
    summarize('a', { title: 'Alpha task', updatedAt: 10 }),
    summarize('b', { title: 'Beta review', updatedAt: 20 }),
    summarize('c', { title: 'Gamma notes', updatedAt: 30 }),
    summarize('d', { title: 'Delta notes', updatedAt: 40 }),
    summarize('e', { origin: 'subagent', updatedAt: 50 }),
    summarize('f', { origin: 'side', updatedAt: 60 }),
    summarize('g', { blank: true, updatedAt: 70, retainedBy: { mainView: 1 } }),
    summarize('h', { blank: true, updatedAt: 80 }),
  ];
  const list = makeList(rows);
  const workspace = { workspaceId: 'w1', path: 'E:/repo', sessionIds: rows.map((row) => row.id) };
  let data = api.addGroup(api.emptyData(), 'w1', 'Feature work', 'g1').data;
  data = api.addGroup(data, 'w1', 'Empty group', 'g2').data;
  data = api.assignSession(data, 'a', 'g1');
  data = api.assignSession(data, 'b', 'g1');
  data = api.assignSession(data, 'g', 'g1');
  data = api.assignSession(data, 'e', 'g1');
  const currentId = api.findCurrentSessionId(list);
  assert.equal(currentId, 'g');
  const projected = api.partitionGroupedSessions({ workspace, list, data, currentId, query: '' });
  assert.deepEqual(projected.groups.map((group) => group.name), ['Feature work', 'Empty group']);
  assert.deepEqual(projected.groups[0].sessions.map((row) => row.id), ['g', 'b', 'a']);
  assert.deepEqual(projected.groups[1].sessions, []);
  assert.deepEqual(projected.ungrouped.map((row) => row.id), ['d', 'c']);
  assert.equal(projected.total, 5, 'e, f and the non-current blank h stay hidden');
});

test('current placeholder and pinned sessions lead, and archived rows follow the visibility flag', () => {
  const rows = [
    summarize('a', { updatedAt: 10 }),
    summarize('b', { updatedAt: 20 }),
    summarize('c', { updatedAt: 30 }),
    summarize('d', { updatedAt: 40 }),
    summarize('cur', { blank: true, updatedAt: 1, retainedBy: { mainView: 1 } }),
  ];
  const list = makeList(rows);
  const workspace = { workspaceId: 'w1', path: 'E:/repo', sessionIds: rows.map((row) => row.id) };
  let data = api.addGroup(api.emptyData(), 'w1', 'All', 'g1').data;
  for (const id of ['a', 'b', 'c', 'd', 'cur']) data = api.assignSession(data, id, 'g1');
  const currentId = api.findCurrentSessionId(list);
  const pinned = api.partitionGroupedSessions({
    workspace, list, data, currentId, pinnedSessionIds: ['b', 'a'], archivedSessionIds: [],
  });
  assert.deepEqual(pinned.groups[0].sessions.map((row) => row.id), ['cur', 'b', 'a', 'd', 'c']);
  const hiddenArchive = api.partitionGroupedSessions({
    workspace, list, data, currentId, pinnedSessionIds: ['b', 'a'], archivedSessionIds: ['b'],
  });
  assert.deepEqual(hiddenArchive.groups[0].sessions.map((row) => row.id), ['cur', 'a', 'd', 'c']);
  assert.equal(hiddenArchive.total, 4);
  const shownArchive = api.partitionGroupedSessions({
    workspace, list, data, currentId, pinnedSessionIds: ['b', 'a'], archivedSessionIds: ['b'], showArchived: true,
  });
  assert.deepEqual(shownArchive.groups[0].sessions.map((row) => row.id), ['cur', 'a', 'd', 'c', 'b'],
    'an archived session is shown by recency, not in the active pinned block');
  assert.equal(shownArchive.total, 5);
});

test('search matches session titles, assigned group names, and workspace names but respects visibility', () => {
  const rows = [
    summarize('a', { title: 'Alpha task', updatedAt: 10 }),
    summarize('b', { title: 'Plan review', updatedAt: 20 }),
    summarize('c', { title: 'Design docs', updatedAt: 30 }),
    summarize('d', { title: 'Old design', updatedAt: 40 }),
    summarize('e', { origin: 'subagent', title: 'Design child', updatedAt: 50 }),
  ];
  const list = makeList(rows);
  const workspace = { workspaceId: 'w1', path: 'E:/alpha-workspace', sessionIds: rows.map((row) => row.id) };
  let data = api.addGroup(api.emptyData(), 'w1', 'Feature', 'g1').data;
  data = api.addGroup(data, 'w1', 'Design system', 'g2').data;
  data = api.assignSession(data, 'a', 'g1');
  data = api.assignSession(data, 'b', 'g2');
  data = api.assignSession(data, 'd', 'g1');
  data = api.assignSession(data, 'e', 'g2');
  const archivedSessionIds = ['d'];
  const byTitleAndGroup = api.partitionGroupedSessions({
    workspace, list, data, currentId: undefined, query: ' DESIGN ', archivedSessionIds, workspaceTitle: 'Alpha workspace',
  });
  assert.deepEqual(byTitleAndGroup.groups[0].sessions, []);
  assert.deepEqual(byTitleAndGroup.groups[1].sessions.map((row) => row.id), ['b'], 'assigned group name matches');
  assert.deepEqual(byTitleAndGroup.ungrouped.map((row) => row.id), ['c'], 'title matches');
  assert.equal(byTitleAndGroup.total, 2);

  const byGroup = api.partitionGroupedSessions({
    workspace, list, data, currentId: undefined, query: 'feature', archivedSessionIds, workspaceTitle: 'Alpha workspace',
  });
  assert.deepEqual(byGroup.groups[0].sessions.map((row) => row.id), ['a']);
  assert.deepEqual(byGroup.groups[1].sessions, []);
  assert.deepEqual(byGroup.ungrouped, []);
  assert.equal(byGroup.total, 1);

  const byWorkspace = api.partitionGroupedSessions({
    workspace, list, data, currentId: undefined, query: 'alpha-workspace', archivedSessionIds, workspaceTitle: 'Alpha workspace',
  });
  assert.deepEqual(byWorkspace.groups[0].sessions.map((row) => row.id), ['a']);
  assert.deepEqual(byWorkspace.groups[1].sessions.map((row) => row.id), ['b']);
  assert.deepEqual(byWorkspace.ungrouped.map((row) => row.id), ['c']);
  assert.equal(byWorkspace.total, 3);

  const hiddenArchive = api.partitionGroupedSessions({
    workspace, list, data, currentId: undefined, query: 'old design', archivedSessionIds, workspaceTitle: 'Alpha workspace',
  });
  assert.equal(hiddenArchive.total, 0);
  const shownArchive = api.partitionGroupedSessions({
    workspace, list, data, currentId: undefined, query: 'old design', archivedSessionIds, workspaceTitle: 'Alpha workspace', showArchived: true,
  });
  assert.deepEqual(shownArchive.groups[0].sessions.map((row) => row.id), ['d']);
  assert.equal(shownArchive.total, 1);
  const none = api.partitionGroupedSessions({
    workspace, list, data, currentId: undefined, query: 'nothing-here', archivedSessionIds, workspaceTitle: 'Alpha workspace',
  });
  assert.equal(none.total, 0);
  assert.deepEqual(none.groups.map((group) => group.sessions), [[], []]);
});

test('sessions outside every workspace form a sorted stray list independent of groups', () => {
  const rows = [
    summarize('a', { updatedAt: 10 }),
    summarize('b', { updatedAt: 20 }),
    summarize('c', { title: 'Stray design', updatedAt: 30 }),
    summarize('d', { title: 'Stray old', updatedAt: 40 }),
    summarize('e', { origin: 'subagent', updatedAt: 50 }),
    summarize('f', { origin: 'side', updatedAt: 60 }),
  ];
  const list = makeList(rows);
  const workspaces = [{ workspaceId: 'w1', sessionIds: ['a', 'b'] }];
  const base = { workspaces, list, currentId: undefined, archivedSessionIds: ['d'], pinnedSessionIds: ['a'] };
  assert.deepEqual(api.computeStraySessions({ ...base, query: '' }).map((row) => row.id), ['c']);
  assert.deepEqual(api.computeStraySessions({ ...base, query: 'design' }).map((row) => row.id), ['c']);
  assert.deepEqual(api.computeStraySessions({ ...base, query: 'stray' }).map((row) => row.id), ['c']);
  assert.deepEqual(api.computeStraySessions({ ...base, query: '', showArchived: true }).map((row) => row.id), ['d', 'c']);
  assert.deepEqual(api.computeStraySessions({ ...base, query: 'old', showArchived: true }).map((row) => row.id), ['d']);
  assert.deepEqual(api.computeStraySessions({ ...base, query: 'missing' }), []);
});

test('workspace drag ordering computes the Host insert anchor and skips no-op drops', () => {
  const ids = ['a', 'b', 'c'];
  // Dropping immediately above/below the dragged row leaves the order unchanged.
  assert.equal(api.workspaceReorderAnchor(ids, 'a', 'b', 'before'), null);
  assert.equal(api.workspaceReorderAnchor(ids, 'b', 'a', 'after'), null);
  assert.equal(api.workspaceReorderAnchor(ids, 'a', 'a', 'after'), null);
  // Moving a later row before an earlier one anchors on that earlier row.
  assert.deepEqual(api.workspaceReorderAnchor(ids, 'b', 'a', 'before'), { anchor: 'a' });
  assert.deepEqual(api.workspaceReorderAnchor(ids, 'c', 'b', 'before'), { anchor: 'b' });
  assert.deepEqual(api.workspaceReorderAnchor(ids, 'c', 'a', 'before'), { anchor: 'a' });
  // Moving an earlier row down anchors on the row after the target; after the last row appends.
  assert.deepEqual(api.workspaceReorderAnchor(ids, 'a', 'b', 'after'), { anchor: 'c' });
  assert.deepEqual(api.workspaceReorderAnchor(ids, 'a', 'c', 'after'), { anchor: undefined });
  assert.deepEqual(api.workspaceReorderAnchor(ids, 'b', 'c', 'after'), { anchor: undefined });
  assert.equal(api.workspaceReorderAnchor(ids, 'b', 'c', 'after').anchor, undefined);
  assert.ok(Object.hasOwn(api.workspaceReorderAnchor(ids, 'b', 'c', 'after'), 'anchor'));
  // Unknown ids, a stray target, or an invalid half are never accepted as moves.
  assert.equal(api.workspaceReorderAnchor(ids, 'missing', 'a', 'before'), null);
  assert.equal(api.workspaceReorderAnchor(ids, 'a', 'stray', 'before'), null);
  assert.equal(api.workspaceReorderAnchor(ids, 'a', 'b', 'inside'), null);
  assert.equal(api.workspaceReorderAnchor([], 'a', 'b', 'before'), null);
  assert.equal(api.workspaceReorderAnchor(['a'], 'a', 'a', 'before'), null);
});

test('relative time labels cover the unit boundaries and both languages', () => {
  const now = 1_800_000_000_000;
  const minute = 60000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const samples = [
    [now - 30000, 'now', '刚刚'],
    [now - minute, '1min', '1分钟'],
    [now - 59 * minute, '59min', '59分钟'],
    [now - hour, '1h', '1小时'],
    [now - day, '1d', '1天'],
    [now - 30 * day, '1mo', '1个月'],
    [now - 60 * day, '2mo', '2个月'],
    [now - 360 * day, '1y', '1年'],
    [now - 760 * day, '2y', '2年'],
  ];
  for (const [time, en, zh] of samples) {
    assert.equal(api.relativeLabel(time, now, tEh), en);
    assert.equal(api.relativeLabel(time, now, tZh), zh);
  }
  assert.equal(api.relativeLabel(now + 100000, now, tEh), 'now', 'clock skew never shows a negative age');
});

test('completion detection catches only true -> false running transitions that are not waiting for user input', () => {
  const state = (running, extra) => ({
    running, pendingInteraction: undefined, completionUnread: true, completionFailed: false, ...(extra || {}),
  });
  const previous = api.runningStates(new Map([
    ['run', state(true)], ['failed', state(true)], ['paused', state(true)], ['restart', state(false)],
    ['idle', state(false)], ['archived', state(true)], ['unknown', state(undefined)],
  ]));
  assert.deepEqual([...previous], [
    ['run', true], ['failed', true], ['paused', true], ['restart', false], ['idle', false], ['archived', true],
  ], 'unknown running values are not treated as stopped');
  const current = new Map([
    ['run', state(false)],
    ['failed', state(false, { completionFailed: true })],
    ['paused', state(false, { pendingInteraction: { kind: 'approval' } })],
    ['restart', state(true)],
    ['idle', state(false, { completionUnread: false })],
    ['archived', state(false)],
    ['new', state(false)],
  ]);
  assert.deepEqual(api.completedSessionIds(previous, current, ['archived']), ['run', 'failed']);
  assert.deepEqual(api.completedSessionIds(null, current, []), [], 'the first snapshot is only a baseline');
  assert.deepEqual(api.completedSessionIds(previous, null, []), []);
  assert.deepEqual(api.completedSessionIds(previous, current, ['archived', 'run', 'failed']), [], 'archived completions stay hidden');
  assert.deepEqual([...api.runningStates(null)], []);
});

test('a completed running session opens only its own folded group and workspace path', () => {
  let data = api.emptyData();
  data = api.addGroup(data, 'ws1', '正在进行', 'g1').data;
  data = api.addGroup(data, 'ws1', '其他', 'g2').data;
  data = api.assignSession(data, 's1', 'g1');
  data = api.assignSession(data, 's2', 'g2');
  data = api.toggleGroupCollapsed(data, 'ws1', 'g1');
  data = api.toggleGroupCollapsed(data, 'ws1', 'g2');
  data = api.setWorkspaceCollapsed(data, 'ws1', true);
  data = api.setUngroupedCollapsed(data, 'ws1', true);
  const workspaces = [{ workspaceId: 'ws1', sessionIds: ['s1', 's2', 's3'] }];
  const before = JSON.stringify(data);
  const next = api.revealCompletedSessions(data, ['s1'], workspaces, []);
  assert.equal(JSON.stringify(data), before, 'the previous grouping snapshot is not mutated');
  assert.equal(next.groupsByWorkspace.ws1.find(group => group.id === 'g1').collapsed, false);
  assert.equal(next.groupsByWorkspace.ws1.find(group => group.id === 'g2').collapsed, true, 'other groups stay folded');
  assert.equal(next.collapsedWorkspaces.ws1, undefined, 'the containing workspace opens so the group is actually visible');
  assert.equal(next.collapsedUngrouped.ws1, true, 'an unrelated ungrouped bucket stays folded');
  const restored = api.revealCompletedSessions(next, ['s2'], workspaces, []);
  assert.equal(restored.groupsByWorkspace.ws1.find(group => group.id === 'g2').collapsed, false);
  assert.equal(api.revealCompletedSessions(next, [], workspaces, []), next);
});

test('completed ungrouped sessions reveal their bucket, stray sessions reveal the synthetic list, archived sessions do not', () => {
  let data = api.emptyData();
  data = api.setWorkspaceCollapsed(data, 'ws1', true);
  data = api.setUngroupedCollapsed(data, 'ws1', true);
  const workspaces = [{ workspaceId: 'ws1', sessionIds: ['s1'] }];
  const ungrouped = api.revealCompletedSessions(data, ['s1'], workspaces, []);
  assert.equal(ungrouped.collapsedWorkspaces.ws1, undefined);
  assert.equal(ungrouped.collapsedUngrouped.ws1, undefined);
  const strayData = api.setWorkspaceCollapsed(data, api.STRAY_KEY, true);
  const stray = api.revealCompletedSessions(strayData, ['stray1'], workspaces, []);
  assert.equal(stray.collapsedWorkspaces[api.STRAY_KEY], undefined);
  assert.equal(stray.collapsedUngrouped.ws1, true, 'an unrelated ungrouped bucket is untouched');
  const archived = api.revealCompletedSessions(ungrouped, ['s1'], workspaces, ['s1']);
  assert.equal(archived, ungrouped, 'archived completions do not reopen intentionally hidden sessions');
  assert.equal(api.revealCompletedSessions(data, ['s1'], workspaces, ['s1']), data);
});

test('rightbar overlay survives a session switch whose transcript geometry appears later, and retries from a native-pushed frame', () => {
  const previousDocument = globalThis.document;
  const previousRaf = globalThis.requestAnimationFrame;
  const previousCancel = globalThis.cancelAnimationFrame;
  let nextId = 1;
  let queued = new Map();
  globalThis.requestAnimationFrame = (callback) => { const id = nextId++; queued.set(id, callback); return id; };
  globalThis.cancelAnimationFrame = (id) => { queued.delete(id); };
  const runFrame = () => { const callbacks = [...queued.values()]; queued = new Map(); for (const callback of callbacks) callback(Date.now()); };
  const runScenario = (options) => {
    const calls = [];
    const frame = {
      hasAttribute(name) { return name === 'data-rightbar-collapsed' && frame.collapsed; },
      getBoundingClientRect() { return { right: 1920, width: 1920 }; },
      collapsed: options.collapsed,
    };
    const rightbarColumn = { parentElement: frame };
    let columnWidth = options.columnWidth;
    const column = { getBoundingClientRect() { return { right: columnWidth > 0 ? 1237 : 0, width: columnWidth }; } };
    const panelWidth = options.panelWidth || 576;
    const panel = {
      style: { getPropertyValue(name) { return name === '--dsh-sidebar-right-panel-width' ? `${panelWidth}px` : ''; } },
      closest(selector) {
        if (selector === '[hidden]' || selector === '[data-rightbar-col]') return selector === '[hidden]' ? null : rightbarColumn;
        return null;
      },
      getBoundingClientRect() { return { width: panelWidth }; },
    };
    globalThis.document = {
      querySelectorAll(selector) {
        return selector === '[data-sidebar-right-panel="push"][data-sidebar-right-open]' ? [panel] : [];
      },
      querySelector(selector) {
        if (selector === '[data-conversation-variant="main"] [data-chat-flow]') return column;
        if (selector === '[data-conversation-content][data-conversation-variant="main"]') return {};
        return null;
      },
    };
    const originalMethod = function (track, fullscreen) {
      calls.push([track, fullscreen]);
      frame.collapsed = !track;
      if (options.autoGeometry) columnWidth = track ? 680 : 880;
    };
    const layout = Object.create({ openRightbar: originalMethod });
    const disposers = [];
    plugin.apply({
      get(name) {
        if (name === 'locale') return { register() { return () => {}; } };
        if (name === 'uiWorkspace') return { openSession() {}, startSession() {}, async unarchiveSession() {}, async pickDirectory() { return null; } };
        if (name === 'workspaces') return { create: async () => ({}), insertBefore: async () => {} };
        if (name === 'layout') return layout;
        if (name === 'sidebarRight') return { isExpanded: () => true, isFullscreen: () => false };
        throw new Error('unexpected service ' + name);
      },
      effect(setup) { const dispose = setup(); if (typeof dispose === 'function') disposers.push(dispose); return dispose; },
      slots: { inject(_key, callback) { callback(); }, register() { return () => {}; } },
    });
    return { calls, frame, layout, runFrame, cleanup: () => { for (const dispose of disposers.reverse()) dispose(); } };
  };
  try {
    // A. Returning from another session: the panel reports before chat-flow has real size.
    const later = runScenario({ collapsed: true, columnWidth: 0 });
    try {
      later.layout.openRightbar(true, false);
      assert.deepEqual(later.calls, [[false, false]], 'the overlay is kept optimistically while geometry is pending');
      assert.equal(queued.size, 1);
      later.runFrame();
      assert.deepEqual(later.calls, [[false, false]], 'an empty/still-mounted column does not trigger a premature native fallback');
      assert.equal(queued.size, 1, 'the geometry check retries on the next frame');
      // Now the switched-in conversation has mounted; its full-width geometry fits.
      assert.equal(later.frame.collapsed, true);
      const columnWidthNode = globalThis.document.querySelector('[data-conversation-variant="main"] [data-chat-flow]');
      const originalRect = columnWidthNode.getBoundingClientRect;
      columnWidthNode.getBoundingClientRect = () => ({ right: 1237, width: 880 });
      assert.equal(originalRect.call(columnWidthNode).width, 0);
      later.runFrame();
      assert.deepEqual(later.calls, [[false, false]], 'the verified fitting overlay stays without a native report');
    } finally { later.cleanup(); }

    // B. The previous session had already fallen back to the native push. A new report tries overlay again.
    const retry = runScenario({ collapsed: false, columnWidth: 680, autoGeometry: true });
    try {
      retry.layout.openRightbar(true, false);
      assert.deepEqual(retry.calls, [[false, false]], 'a native-pushed frame is trial-reflowed as overlay');
      assert.equal(retry.frame.collapsed, true);
      retry.runFrame();
      assert.deepEqual(retry.calls, [[false, false]], 'it stays overlay because the measured full-width column fits');
    } finally { retry.cleanup(); }

    // C. If the trial reflow really would cover content, the native push is restored.
    const wide = runScenario({ collapsed: false, columnWidth: 680, panelWidth: 1000, autoGeometry: true });
    try {
      wide.layout.openRightbar(true, false);
      assert.deepEqual(wide.calls, [[false, false]]);
      // Simulate a column whose right edge still overlaps a 1000px panel at x=920.
      const columnNode = globalThis.document.querySelector('[data-conversation-variant="main"] [data-chat-flow]');
      const originalFn = wide.layout.openRightbar;
      void originalFn;
      assert.equal(typeof columnNode.getBoundingClientRect, 'function');
      // Panel width 1000 but the trial autoGeometry column still reaches 1237: not a fit.
      wide.runFrame();
      assert.deepEqual(wide.calls, [[false, false], [true, false]], 'non-fitting trial reverts to the shipped push');
      assert.equal(wide.frame.collapsed, false);
    } finally { wide.cleanup(); }
  } finally {
    globalThis.requestAnimationFrame = previousRaf;
    globalThis.cancelAnimationFrame = previousCancel;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});
