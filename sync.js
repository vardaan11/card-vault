// sync.js — Zero-dependency GitHub Private Repo Sync (AES-256 ciphertext only)

const GITHUB_API_BASE = 'https://api.github.com';
const GITHUB_API_VERSION = '2022-11-28';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = String(b64 || '').replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function githubHeaders(token, withJson = false) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': GITHUB_API_VERSION
  };
  if (withJson) headers['Content-Type'] = 'application/json';
  return headers;
}

function encodePath(path) {
  return String(path || 'vault.enc')
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function mapGithubError(status, context) {
  if (status === 401) {
    return new Error('Token rejected (401). Check that you pasted the full token and it has not expired.');
  }
  if (status === 403) {
    return new Error('Permission denied (403). Grant "Contents: Read and write" to this token.');
  }
  if (status === 404 && context === 'repo') {
    return new Error('Repository not found (404). Check username/repo name and token repository access.');
  }
  if (status === 409) {
    const err = new Error('Sync conflict (409). Retrying with latest remote state.');
    err.code = 409;
    return err;
  }
  return new Error(`GitHub API error (${status}).`);
}

async function verifyGithubRepo(cfg) {
  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
  const res = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: githubHeaders(cfg.token)
  });
  if (!res.ok) throw mapGithubError(res.status, 'repo');
  return res.json();
}

async function fetchRemoteVaultFile(cfg) {
  const filePath = encodePath(cfg.path || 'vault.enc');
  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${filePath}`;
  const res = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    headers: githubHeaders(cfg.token)
  });

  if (res.status === 404) return null;
  if (!res.ok) throw mapGithubError(res.status, 'file');

  const data = await res.json();
  if (!data || !data.content) {
    throw new Error('Remote vault file is empty or unreadable.');
  }

  return {
    sha: data.sha,
    encryptedText: base64ToUtf8(data.content)
  };
}

async function pushRemoteVaultFile(cfg, encryptedText, sha = null) {
  const filePath = encodePath(cfg.path || 'vault.enc');
  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${filePath}`;
  const body = {
    message: `Sync vault ${new Date().toISOString()}`,
    content: utf8ToBase64(encryptedText)
  };
  if (sha) body.sha = sha;

  const res = await fetch(url, {
    method: 'PUT',
    cache: 'no-store',
    headers: githubHeaders(cfg.token, true),
    body: JSON.stringify(body)
  });

  if (!res.ok) throw mapGithubError(res.status, 'push');
  const data = await res.json();
  return { sha: data?.content?.sha || null };
}

function mergeCollection(localList, remoteList, localVaultTs, remoteVaultTs, deletedIds) {
  const localMap = new Map();
  const remoteMap = new Map();
  (localList || []).forEach((item) => {
    if (item && item.id) localMap.set(item.id, item);
  });
  (remoteList || []).forEach((item) => {
    if (item && item.id) remoteMap.set(item.id, item);
  });

  // Keep existing local order first, then prepend newly discovered remote items
  const newRemoteIds = [];
  remoteMap.forEach((_, id) => {
    if (!localMap.has(id)) newRemoteIds.push(id);
  });
  const orderedIds = [...newRemoteIds, ...Array.from(localMap.keys())];

  const merged = [];
  orderedIds.forEach((id) => {
    const localItem = localMap.get(id);
    const remoteItem = remoteMap.get(id);

    let winner = null;
    if (localItem && remoteItem) {
      const lTs = localItem.updatedAt || localVaultTs || '';
      const rTs = remoteItem.updatedAt || remoteVaultTs || '';
      winner = rTs > lTs ? remoteItem : localItem;
    } else {
      winner = localItem || remoteItem;
    }

    const delTs = deletedIds[id];
    const winTs = winner.updatedAt || (winner === remoteItem ? remoteVaultTs : localVaultTs) || '';
    if (delTs && delTs >= winTs) {
      return; // Item was deleted more recently than its last edit
    }
    merged.push(winner);
  });

  return merged;
}

function canonicalSnapshot(vault) {
  const sortById = (arr) =>
    [...(arr || [])].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const sortedDel = {};
  Object.keys(vault.deletedIds || {})
    .sort()
    .forEach((k) => {
      sortedDel[k] = vault.deletedIds[k];
    });
  return JSON.stringify({
    cards: sortById(vault.cards),
    vouchers: sortById(vault.vouchers),
    relations: vault.relations || [],
    deletedIds: sortedDel
  });
}

function mergeVaultPayloads(localVault, remoteVault, normalizeRelationsFn) {
  const localTs = localVault.updatedAt || '';
  const remoteTs = remoteVault.updatedAt || '';

  const mergedDeleted = { ...(remoteVault.deletedIds || {}) };
  Object.entries(localVault.deletedIds || {}).forEach(([id, ts]) => {
    if (!mergedDeleted[id] || ts > mergedDeleted[id]) {
      mergedDeleted[id] = ts;
    }
  });

  const mergedCards = mergeCollection(
    localVault.cards,
    remoteVault.cards,
    localTs,
    remoteTs,
    mergedDeleted
  );
  const mergedVouchers = mergeCollection(
    localVault.vouchers,
    remoteVault.vouchers,
    localTs,
    remoteTs,
    mergedDeleted
  );

  // Use the newer vault's relation list as base so removed unused relations stay removed
  const baseRelations =
    remoteTs > localTs && Array.isArray(remoteVault.relations)
      ? remoteVault.relations
      : localVault.relations;
  const mergedRelations = normalizeRelationsFn(baseRelations, mergedCards);

  const merged = {
    cards: mergedCards,
    vouchers: mergedVouchers,
    relations: mergedRelations,
    deletedIds: mergedDeleted,
    updatedAt: localTs >= remoteTs ? localTs || new Date().toISOString() : remoteTs
  };

  const mergedSnap = canonicalSnapshot(merged);
  const localChanged = mergedSnap !== canonicalSnapshot(localVault);
  const remoteChanged = mergedSnap !== canonicalSnapshot(remoteVault);

  return { merged, localChanged, remoteChanged };
}
// END OF SYNC
