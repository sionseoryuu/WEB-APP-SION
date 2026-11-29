// Workspace isolation guard: keeps local workspace blobs scoped to their canonical
// account + workspace identity. This is a safety boundary against accidental
// cross-workspace reads caused by stale registry entries or storage key mix-ups.
import { MAIN_WS, baseOf, idOf, keyFor } from './workspaces.js';
import { wsStoreKey } from './storage.js';

const META_PREFIX = 'lifeos:wsmeta:';
const META_VERSION = 1;

export const workspaceMetaKey = (workspaceKey) => `${META_PREFIX}${workspaceKey}`;

export function canonicalWorkspace(base, id = MAIN_WS) {
  const safeBase = String(base || '').trim();
  const safeId = String(id || MAIN_WS).trim();
  if (!safeBase) throw new Error('workspace_base_missing');
  if (safeId !== MAIN_WS && !/^[A-Za-z0-9]+$/.test(safeId)) throw new Error('workspace_id_invalid');
  return { base: safeBase, id: safeId, key: keyFor(safeBase, safeId) };
}

function readMeta(workspaceKey, storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(workspaceMetaKey(workspaceKey)) || 'null');
    return value && value.v === META_VERSION ? value : null;
  } catch {
    return null;
  }
}

function writeMeta(scope, storage = globalThis.localStorage) {
  try {
    storage.setItem(workspaceMetaKey(scope.key), JSON.stringify({ v: META_VERSION, base: scope.base, id: scope.id }));
  } catch {
    /* storage unavailable; caller still owns normal error handling */
  }
}

// Legacy workspaces are accepted once and stamped with their scope. Future reads
// require the stamp to match, preventing a stale/mismatched workspace key from
// silently loading another workspace's blob.
export function readWorkspaceScoped(workspaceKey, storage = globalThis.localStorage) {
  const base = baseOf(workspaceKey);
  const id = idOf(workspaceKey);
  const scope = canonicalWorkspace(base, id);
  try {
    const raw = storage.getItem(wsStoreKey(scope.key));
    if (!raw) return null;
    const meta = readMeta(scope.key, storage);
    if (meta && (meta.base !== scope.base || meta.id !== scope.id)) return null;
    if (!meta) writeMeta(scope, storage);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeWorkspaceScoped(workspaceKey, data, storage = globalThis.localStorage) {
  const scope = canonicalWorkspace(baseOf(workspaceKey), idOf(workspaceKey));
  storage.setItem(wsStoreKey(scope.key), JSON.stringify(data));
  writeMeta(scope, storage);
  return scope.key;
}

export function clearWorkspaceScoped(workspaceKey, storage = globalThis.localStorage) {
  const scope = canonicalWorkspace(baseOf(workspaceKey), idOf(workspaceKey));
  storage.removeItem(wsStoreKey(scope.key));
  storage.removeItem(workspaceMetaKey(scope.key));
}

export function workspaceIsolationSnapshot(workspaceKey, storage = globalThis.localStorage) {
  const scope = canonicalWorkspace(baseOf(workspaceKey), idOf(workspaceKey));
  const meta = readMeta(scope.key, storage);
  return { ...scope, stamped: !!meta, matches: !meta || (meta.base === scope.base && meta.id === scope.id) };
}
