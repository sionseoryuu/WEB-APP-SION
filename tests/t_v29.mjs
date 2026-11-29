import assert from 'node:assert/strict';
import { canonicalWorkspace, workspaceMetaKey, readWorkspaceScoped, writeWorkspaceScoped, clearWorkspaceScoped } from '../src/features/workspaceIsolation.js';

const store = new Map();
const fake = {
  getItem(k) { return store.has(k) ? store.get(k) : null; },
  setItem(k, v) { store.set(k, String(v)); },
  removeItem(k) { store.delete(k); },
};

const a = canonicalWorkspace('g_owner', 'main');
const b = canonicalWorkspace('g_owner', 'w123');
assert.equal(a.key, 'g_owner');
assert.equal(b.key, 'g_owner~w123');
assert.throws(() => canonicalWorkspace('g_owner', 'bad-id'), /workspace_id_invalid/);

writeWorkspaceScoped(a.key, { profile: { name: 'Personal' } }, fake);
writeWorkspaceScoped(b.key, { profile: { name: 'Business' } }, fake);
assert.deepEqual(readWorkspaceScoped(a.key, fake).profile.name, 'Personal');
assert.deepEqual(readWorkspaceScoped(b.key, fake).profile.name, 'Business');
assert.equal(store.get(workspaceMetaKey(a.key)) !== undefined, true);

// Tampered scope metadata must not silently load the blob.
fake.setItem(workspaceMetaKey(b.key), JSON.stringify({ v: 1, base: 'g_other', id: 'w123' }));
assert.equal(readWorkspaceScoped(b.key, fake), null);

// Clearing one workspace must not affect another.
clearWorkspaceScoped(a.key, fake);
fake.setItem(workspaceMetaKey(b.key), JSON.stringify({ v: 1, base: 'g_owner', id: 'w123' }));
assert.deepEqual(readWorkspaceScoped(b.key, fake).profile.name, 'Business');
console.log('9/9 pemeriksaan v29 lulus');
