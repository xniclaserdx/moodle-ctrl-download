// Download Moodle files directly with Ctrl+click (Cmd+click on macOS).
(() => {
  'use strict';

  // Moodle can run on any domain, including under a path such as /learn/.
  const moodlePage = document.querySelector(
    'body[id^="page-"][class*="pagelayout-"], ' +
    'link[rel="stylesheet"][href*="/theme/styles.php"], ' +
    'script[src*="/lib/javascript.php/"]'
  );
  if (!moodlePage) return;

  function decodeFilename(name) {
    // Fetch exposes each header byte as a character. Some servers send raw UTF-8.
    if (/[^\x00-\xff]/.test(name)) return name;
    try {
      const bytes = Uint8Array.from(name, c => c.charCodeAt(0));
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      return name;
    }
  }

  function getFilename(response) {
    const cd = response.headers.get('Content-Disposition') || '';
    // Read whole parameters so semicolons and escaped quotes inside names survive.
    const params = /(?:^|;)\s*([^;=\s]+)\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^;]*))/g;
    let plain;
    for (const [, key, quoted, token] of cd.matchAll(params)) {
      const value = quoted === undefined ? token.trim() : quoted.replace(/\\(.)/g, '$1');
      if (key.toLowerCase() === 'filename') plain = value;
      if (key.toLowerCase() === 'filename*') {
        try {
          const name = decodeURIComponent(value.replace(/^UTF-8'[^']*'/i, ''));
          if (name) return name;
        } catch {
          // A malformed filename* can still have a usable filename fallback.
        }
      }
    }
    if (plain) return decodeFilename(plain);

    const last = new URL(response.url).pathname.split('/').pop() || 'download';
    try { return decodeURIComponent(last); } catch (_) { return last; }
  }

  let downloadNotice;

  function showDownloadError(originalUrl) {
    downloadNotice?.remove();
    const notice = document.createElement('div');
    notice.setAttribute('role', 'alert');
    notice.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:2147483647;' +
      'display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem;max-width:90vw;' +
      'padding:0.75rem 1rem;border-radius:0.5rem;background:#202632;color:white;font:14px/1.5 system-ui';

    const open = document.createElement('a');
    open.href = originalUrl;
    open.target = '_blank';
    open.rel = 'noopener';
    open.textContent = 'Open original link';
    open.style.cssText = 'color:#a7daff;text-decoration:underline';
    open.addEventListener('click', () => notice.remove());

    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.textContent = 'Dismiss';
    dismiss.style.cssText = 'background:transparent;color:inherit;border:1px solid;border-radius:4px;cursor:pointer';
    dismiss.addEventListener('click', () => notice.remove());

    notice.append('Download failed.', open, dismiss);
    document.body.appendChild(notice);
    downloadNotice = notice;
  }

  async function download(link, url) {
    const originalUrl = link.href;
    const oldOpacity = link.style.opacity;
    const oldCursor = link.style.cursor;
    link.style.opacity = '0.5';
    link.style.cursor = 'progress';
    try {
      // Use the current Moodle session and follow redirects to pluginfile.php.
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('HTTP ' + response.status);

      const type = response.headers.get('Content-Type') || '';
      if (type.includes('text/html')) {
        // Moodle may have returned a folder or a login page.
        throw new Error('Moodle returned an HTML page instead of a file.');
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = getFilename(response);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (err) {
      console.warn('[Ctrl+Click Download] Download failed.', err);
      showDownloadError(originalUrl);
    } finally {
      link.style.opacity = oldOpacity;
      link.style.cursor = oldCursor;
    }
  }

  document.addEventListener('click', (e) => {
    if (!e.isTrusted || e.button !== 0 || !(e.ctrlKey || e.metaKey)) return;

    const link = e.target.closest('a[href]');
    if (!link || downloadNotice?.contains(link)) return;

    const url = new URL(link.href, location.href);
    if (url.protocol !== 'https:' || url.origin !== location.origin) return;

    const isResource = url.pathname.endsWith('/mod/resource/view.php');
    const isPluginfile = url.pathname.includes('/pluginfile.php/') ||
      (url.pathname.endsWith('/pluginfile.php') && url.searchParams.has('file'));
    if (!isResource && !isPluginfile) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    // Ask Moodle to redirect resource links to the file.
    if (isResource) url.searchParams.set('redirect', '1');
    download(link, url.href);
  }, true);
})();
