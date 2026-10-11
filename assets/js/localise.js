/**
 * COPY AN INSERTED PATTERN'S IMAGES INTO THE MEDIA LIBRARY, ONCE.
 *
 * WHEN. Only for blocks that arrive after the editor has loaded: an inserted
 * pattern or a paste. The blocks a page opened
 * with are never touched, so opening an old page edits nothing. Blocks that a
 * synced pattern or template part loads later sit under controlled inner
 * blocks and are skipped for the same reason.
 *
 * WHAT. An image the plugin knows: its URL is one of the plugin's bundled
 * files (by file name under `folder`), or one of the public template URLs the
 * bundled file replaces, matched by fingerprint (`fingerprint()` below, the
 * same FNV-1a 64 the build writes into the manifest, so the plugin names no
 * remote URL). The server is sent the manifest key (a sha256), never a URL,
 * and answers with the attachment's id and URL (every picture is a raster:
 * the logo marks are PNGs drawn from their SVGs by the builds). The block is
 * then updated with both, so
 * its saved markup carries `wp-image-N` and the front end gets a srcset.
 *
 * CONFIG, inline before this file (inc/media.php):
 *   window.patternpasteMedia = { endpoint, folder, known: { <file or fingerprint>: <key> }, messages }
 *
 * A failed copy leaves the block as it was (its bundled URL keeps working
 * while the plugin is installed) and says so once, with Retry.
 */
(function () {
  if (window.patternpasteMediaLoaded) return;
  window.patternpasteMediaLoaded = true;
  const wp = window.wp;
  const config = window.patternpasteMedia;
  if (!config || !config.endpoint || !wp || !wp.data || !wp.apiFetch) return;
  const known = config.known || {};
  const folder = config.folder || '';
  const messages = config.messages || {};
  /** Loaded blocks keep arriving briefly after the editor says it is ready; they are not insertions. */
  const SETTLE_MS = 1500;

  /** The attribute pair each image-bearing core block keeps its picture in. */
  const FIELDS = {
    'core/image': { url: 'url', id: 'id' },
    'core/cover': { url: 'url', id: 'id', only: (a) => !a.backgroundType || a.backgroundType === 'image' },
    'core/media-text': { url: 'mediaUrl', id: 'mediaId', only: (a) => !a.mediaType || a.mediaType === 'image' }
  };

  /** FNV-1a 64 of the URL's UTF-8 bytes, as 16 hex digits: PHP's hash( 'fnv1a64' ), and the build's. */
  const fingerprint = (text) => {
    if (typeof BigInt !== 'function' || typeof TextEncoder !== 'function') return '';
    let hash = BigInt('0xcbf29ce484222325');
    const prime = BigInt('0x100000001b3');
    const mask = BigInt('0xffffffffffffffff');
    for (const byte of new TextEncoder().encode(text)) hash = ((hash ^ BigInt(byte)) * prime) & mask;
    return hash.toString(16).padStart(16, '0');
  };

  /** The manifest key for a URL, or null for an image this plugin does not carry. */
  const keyFor = (url) => {
    if (typeof url !== 'string' || !url) return null;
    const at = folder ? url.indexOf(folder) : -1;
    if (at !== -1) {
      const file = url.slice(at + folder.length).split(/[?#]/)[0];
      if (Object.prototype.hasOwnProperty.call(known, file)) return known[file];
    }
    if (!/^https?:\/\//.test(url)) return null;
    const print = fingerprint(url);
    return print && Object.prototype.hasOwnProperty.call(known, print) ? known[print] : null;
  };

  const results = new Map();
  const inFlight = new Map();
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  /** Two copies at a time: each one makes WordPress resize an image, and a pattern can carry ten. */
  const PARALLEL = 2;
  let running = 0;
  const queue = [];
  const slot = () => (running < PARALLEL ? (running += 1, Promise.resolve()) : new Promise((go) => queue.push(go)));
  const release = () => { const next = queue.shift(); if (next) next(); else running -= 1; };

  /** One request per key at a time. A 409 means another tab holds the copy; a server error may pass. Both wait and ask again. */
  const copy = (key) => {
    if (results.has(key)) return Promise.resolve(results.get(key));
    if (inFlight.has(key)) return inFlight.get(key);
    const ask = async (attempt) => {
      await slot();
      let answer;
      try {
        answer = await wp.apiFetch({ path: config.endpoint, method: 'POST', data: { key } });
      } catch (error) {
        release();
        const status = error && error.data && error.data.status;
        if ((status === 409 && attempt < 4) || ((!status || status >= 500) && attempt < 1)) {
          await wait(1500);
          return ask(attempt + 1);
        }
        throw error;
      }
      release();
      return answer;
    };
    const request = ask(0).then((answer) => {
      if (!answer || typeof answer.url !== 'string') throw new Error('no url');
      results.set(key, answer);
      return answer;
    }).finally(() => inFlight.delete(key));
    inFlight.set(key, request);
    return request;
  };

  /** Point each block at its copy, if it still shows the picture it arrived with. */
  const localise = (jobs, persistent = false) => {
    const byKey = new Map();
    for (const job of jobs) {
      if (!byKey.has(job.key)) byKey.set(job.key, []);
      byKey.get(job.key).push(job);
    }
    const failed = [];
    return Promise.all([...byKey].map(([key, group]) => copy(key).then((answer) => {
      const store = wp.data.select('core/block-editor');
      const actions = wp.data.dispatch('core/block-editor');
      for (const job of group) {
        const block = store.getBlock(job.clientId);
        const field = block && FIELDS[block.name];
        if (!field || block.attributes[field.url] !== job.url) continue;
        const next = { [field.url]: answer.url };
        if (answer.id) next[field.id] = answer.id;
        if (!persistent && actions.__unstableMarkNextChangeAsNotPersistent) actions.__unstableMarkNextChangeAsNotPersistent();
        actions.updateBlockAttributes(job.clientId, next);
      }
    }, () => { failed.push(...group); }))).then(() => {
      if (!failed.length || !wp.data.dispatch('core/notices')) return;
      /* translators: %d: how many images could not be copied. */
      const text = wp.i18n.sprintf(wp.i18n._n('Could not copy %d image to your Media Library.', 'Could not copy %d images to your Media Library.', failed.length, 'pattern-paste-block-patterns'), failed.length);
      wp.data.dispatch('core/notices').createNotice('warning', text, {
        id: 'patternpaste-media-copy',
        type: 'snackbar',
        actions: [{ label: messages.retry || 'Retry', onClick: () => localise(failed, persistent) }]
      });
    });
  };

  /** A new block this plugin should copy for, or null. */
  const jobFor = (store, clientId) => {
    const name = store.getBlockName(clientId);
    const field = FIELDS[name];
    if (!field) return null;
    const attributes = store.getBlockAttributes(clientId) || {};
    if (attributes[field.id] || (field.only && !field.only(attributes))) return null;
    const key = keyFor(attributes[field.url]);
    if (!key) return null;
    for (const parent of store.getBlockParents(clientId)) {
      if (store.areInnerBlocksControlled && store.areInnerBlocksControlled(parent) && store.getBlockName(parent) !== 'core/post-content') return null;
    }
    return { clientId, key, url: attributes[field.url] };
  };

  const seen = new Set();
  let lastIds = null;
  let readyAt = 0;
  wp.data.subscribe(() => {
    const store = wp.data.select('core/block-editor');
    if (!store) return;
    if (!readyAt) {
      const editor = wp.data.select('core/editor');
      if (editor && editor.__unstableIsEditorReady && !editor.__unstableIsEditorReady()) return;
      readyAt = Date.now();
    }
    const ids = store.getClientIdsWithDescendants();
    if (ids === lastIds) return;
    lastIds = ids;
    const settling = Date.now() - readyAt < SETTLE_MS;
    const jobs = [];
    for (const clientId of ids) {
      if (seen.has(clientId)) continue;
      seen.add(clientId);
      if (settling) continue;
      const job = jobFor(store, clientId);
      if (job) jobs.push(job);
    }
    if (jobs.length) localise(jobs);
  });
})();
