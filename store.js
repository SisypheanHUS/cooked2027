// Saves everything as one data.json in a private GitHub repo.
// Edits wait in localStorage until GitHub confirms them, so going offline loses nothing.
const Store = (() => {
  const URL_ = 'https://api.github.com/repos/SisypheanHUS/cooked2027-data/contents/data.json';
  const KINDS = ['goals', 'ideas', 'log', 'journal'];
  const TOKEN = 'cooked2027-token', OUTBOX = 'cooked2027-outbox';
  let base = null, sha = null, busy = false, timer, onData = () => {}, onStatus = () => {};
  const read = k => { try { return localStorage.getItem(k) } catch { return null } };
  const write = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { } };
  let token = read(TOKEN), outbox = JSON.parse(read(OUTBOX) || '[]');

  const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const encode = s => { let out = ''; for (const b of new TextEncoder().encode(s)) out += String.fromCharCode(b); return btoa(out) };
  const fail = status => Object.assign(new Error('GitHub ' + status), { status });
  async function api(url, opt = {}) {
    const r = await fetch(url, { cache: 'no-store', ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token } });
    if (!r.ok) throw fail(r.status);
    return r.json();
  }
  async function pull() {
    let f = await api(URL_);
    const s = f.sha;
    if (f.encoding !== 'base64') f = await api(f.git_url); // files over 1 MB arrive without content
    base = JSON.parse(decode(f.content)); sha = s;
  }
  function view(ops = outbox) {
    const v = Object.fromEntries(KINDS.map(k => [k, { ...base[k] }]));
    for (const { k, id, data } of ops) data ? v[k][id] = data : delete v[k][id];
    return v;
  }
  const keep = () => write(OUTBOX, outbox.length ? JSON.stringify(outbox) : '');
  const isAuth = e => e.status === 401 || e.status === 404;

  async function flush() {
    clearTimeout(timer);
    if (busy || !base || !outbox.length) return;
    busy = true; onStatus('saving');
    let wait = 0;
    try {
      for (let tries = 0; ; tries++) {
        const n = outbox.length, next = view(outbox.slice(0, n));
        try {
          const r = await api(URL_, { method: 'PUT', body: JSON.stringify({ message: 'update', sha, content: encode(JSON.stringify(next, null, 1) + '\n') }) });
          base = next; sha = r.content.sha; outbox.splice(0, n); keep();
          break;
        } catch (e) { // another device saved first: take its version, put our edits on top
          if (e.status !== 409 || tries >= 4) throw e;
          await pull();
        }
      }
      onStatus(outbox.length ? 'saving' : 'saved');
      onData(view());
    } catch (e) { onStatus(isAuth(e) ? 'auth' : 'offline'); wait = 15000 }
    busy = false;
    if (outbox.length) timer = setTimeout(flush, wait || 300);
  }
  async function refresh() {
    if (!token || busy || outbox.length) return flush();
    busy = true;
    try { await pull(); onStatus('saved'); onData(view()) } catch (e) { onStatus(isAuth(e) ? 'auth' : 'offline') }
    busy = false;
    if (outbox.length) flush();
  }
  return {
    get connected() { return !!token },
    listen(data, status) { onData = data; onStatus = status },
    async open(newToken) { // throws when the token or the network does not work
      const old = token;
      if (newToken) token = newToken;
      try { await pull() } catch (e) { token = old; throw e }
      write(TOKEN, token); onStatus('saved'); onData(view()); flush();
    },
    forget() { token = null; base = null; write(TOKEN, '') },
    push(op) { outbox.push(op); keep(); onStatus('saving'); clearTimeout(timer); timer = setTimeout(flush, 700) },
    flush, refresh,
  };
})();
if (typeof module !== 'undefined') module.exports = Store;
