/* ══════════════════════════════════════════════
   GITHUB — the only file that talks to GitHub (same idea as Steep It Together). The save is one JSON file in a
   private repository; every save is a commit there. The token is typed once per device and stays on it.
══════════════════════════════════════════════ */

const TOKEN_KEY = 'pageling_github_token';
const GITHUB_WAIT = window.TEST_WAIT || 20000;                       // ms before giving up on an answer (a phone that went to sleep may never get one)
const GITHUB_API = window.TEST_API || 'https://api.github.com';     // TEST_API is only set by tests

function connectGitHub({ owner, repo, file }) {
  const base = `${GITHUB_API}/repos/${owner}/${repo}`;
  let token = localStorage.getItem(TOKEN_KEY), tellUser = () => {};
  const user = () => token ? { id: `${owner}/${repo}`, name: `${owner}/${repo}` } : null;
  let asking = null;                                                  // the request we're waiting for, if any
  const fail = (code, message) => Object.assign(new Error(message), { code });

  async function call(path, options = {}, useToken = token) {
    let res, text;
    const ask = asking = new AbortController(), timer = setTimeout(() => ask.abort(), GITHUB_WAIT);
    try {
      res = await fetch(base + path, { cache: 'no-store', signal: ask.signal, ...options, headers: { Authorization: 'Bearer ' + useToken, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
      text = await res.text();
    } catch (e) { throw fail('offline', 'No connection to GitHub.'); }
    finally { clearTimeout(timer); }
    if (res.status === 401) throw fail('token', 'GitHub didn\'t accept the token. It may have expired: disconnect, then paste a new one.');
    if (res.status === 403 || res.status === 429) {
      const busy = res.status === 429 || /rate limit/i.test(text);
      throw busy ? fail('busy', 'GitHub is busy. Trying again soon.') : fail('token', `The token isn't allowed to save. It needs "Contents: Read and write" for ${repo}.`);
    }
    if (res.status >= 500) throw fail('busy', 'GitHub is having trouble. Trying again soon.');
    return { ok: res.ok, status: res.status, json: () => JSON.parse(text) };
  }
  // Text <-> base64 that keeps accents, emoji and other alphabets intact.
  const encode = text => { let s = ''; new TextEncoder().encode(text).forEach(b => { s += String.fromCharCode(b); }); return btoa(s); };
  const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));

  return {
    onUser(fn) { tellUser = fn; fn(user()); },
    async signIn(text) {
      const next = text.trim(), res = await call('', {}, next);
      if (!res.ok) throw fail('repo', `That token can't open ${owner}/${repo}. Check that the repository exists and that you picked it when making the token.`);
      if (!(await res.json()).private && !confirm(`${repo} is public, so anyone could see your books and reading log. Use it anyway?`)) throw fail('repo', 'Make the repository private on GitHub, then try again.');
      token = next;
      localStorage.setItem(TOKEN_KEY, token);
      tellUser(user());
    },
    giveUp() { if (asking) asking.abort(); },
    signOut() { token = null; localStorage.removeItem(TOKEN_KEY); tellUser(null); },
    // Reads the online save, hands it to decide(), and writes what comes back (null = leave it alone).
    // GitHub refuses the write if the other device saved in between; then it starts again with the new version.
    async update(userId, decide) {
      for (let tries = 0; tries < 5; tries++) {
        const res = await call(`/contents/${file}`);
        if (!res.ok && res.status !== 404) throw fail('read', `Could not read the online save (${res.status}).`);
        const old = res.ok ? await res.json() : null;
        if (old && old.encoding !== 'base64') throw fail('read', 'The online save is too big to read.');
        const next = decide(old ? JSON.parse(decode(old.content)) : null);
        if (!next) return;
        const put = await call(`/contents/${file}`, { method: 'PUT', body: JSON.stringify({ message: 'update save', content: encode(JSON.stringify(next, null, 1)), ...(old && { sha: old.sha }) }) });
        if (put.ok) return;
        if (put.status === 404) throw fail('token', `The token can't save to ${repo}. It needs "Contents: Read and write".`);
        if (put.status !== 409 && put.status !== 422) throw fail('write', `GitHub didn't take the save (${put.status}).`);
        await new Promise(r => setTimeout(r, 400 + Math.random() * 800));
      }
      throw fail('busy', 'Both devices are saving at once. Trying again soon.');
    },
  };
}
