// Sends the saved data to a private GitHub repo, so the log can be read off the phone. One way: nothing is ever loaded back.
// Off until a key is pasted in Plan > Backup. The key opens one repo, stays on this phone and is never in a backup file.
const API = 'https://api.github.com', FILE = 'atlas.json', box = globalThis.localStorage;
export const NEWKEY = 'https://github.com/settings/personal-access-tokens/new?name=atlas-log&description=Atlas+sends+workouts+here&expires_in=365&contents=write';
export const state = () => { try { return JSON.parse(box['atlas-sync']) || {}; } catch { return {}; } };
export const connected = () => !!box['atlas-key'];
export const disconnect = () => { delete box['atlas-key']; delete box['atlas-sync']; };

const WHY = { 401: 'GitHub refused the key. It may have expired. Make a new one.', 403: "This key can't write to atlas-log. Give it Contents: Read and write.", 404: "This key can't open atlas-log. Pick that repo when you make it." };
const api = async (key, path, opt = {}, ok = []) => {
  let r; try { r = await fetch(API + path, { ...opt, cache: 'no-store', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json' } }); } catch { throw Error('No signal. It sends next time.'); }
  if (r.ok) return r.json(); if (ok.includes(r.status)) return null; throw Error(WHY[r.status] || `GitHub had a problem (${r.status}). It tries again next time.`);
};
const hash = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-1', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
const b64 = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };

// Checks the key, and that the repo is private, before anything leaves the phone. Throws the reason in plain words.
export async function connect(text) {
  const key = text.trim(); if (!/^github_pat_\w{20,}$/.test(key)) throw Error("That isn't the right kind of key. It starts with github_pat_");
  const { login } = await api(key, '/user'), repo = `${login}/atlas-log`, info = await api(key, `/repos/${repo}`);
  if (info.private !== true) throw Error('atlas-log is public. Nothing was sent. Make it private first.');
  box['atlas-key'] = key; box['atlas-sync'] = JSON.stringify({ repo }); await sync();
  const { err } = state(); if (err) { disconnect(); throw Error(err); }
}

// Sends only when something changed since the last send. Never throws: a failed send is noted and tried again next time.
let busy = null, again = false;
export const sync = () => { if (busy) { again = true; return busy; } return busy = (async () => { do { again = false; await send(); } while (again); })().finally(() => { busy = null; }); };
async function send() {
  const key = box['atlas-key'], raw = box.tide, was = state(); if (!key || !raw || !was.repo) return;
  const note = x => { if (box['atlas-key'] === key) box['atlas-sync'] = JSON.stringify({ ...was, ...x }); }; // key removed or changed while sending: leave it be
  try {
    const bytes = new TextEncoder().encode(raw), sum = await hash(bytes); if (sum === was.sent) return was.err && note({ err: '' });
    const path = `/repos/${was.repo}/contents/${FILE}`, old = await api(key, path, {}, [404]);
    await api(key, path, { method: 'PUT', body: JSON.stringify({ message: 'log', content: b64(bytes), ...(old && { sha: old.sha }) }) });
    note({ sent: sum, at: Date.now(), err: '' });
  } catch (e) { note({ err: e.message }); }
}

// Every screen: send on open, when the app comes back to the front, and when signal returns
if (globalThis.document) { sync(); document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); }); addEventListener('online', sync); }
