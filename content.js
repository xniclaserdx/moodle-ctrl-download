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

  function getFilename(response) {
    const cd = response.headers.get('Content-Disposition') || '';
    const star = cd.match(/filename\*\s*=\s*(?:UTF-8'')?([^;]+)/i);
    if (star) {
      try { return decodeURIComponent(star[1].trim().replace(/^"|"$/g, '')); } catch (_) {}
    }
    const plain = cd.match(/filename\s*=\s*"?([^";]+)"?/i);
    if (plain) return plain[1].trim();

    const last = new URL(response.url).pathname.split('/').pop() || 'download';
    try { return decodeURIComponent(last); } catch (_) { return last; }
  }

  async function download(link, url) {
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
      console.warn('[Ctrl+Click Download] Download failed. Opening the link in a new tab.', err);
      window.open(link.href, '_blank', 'noopener');
    } finally {
      link.style.opacity = oldOpacity;
      link.style.cursor = oldCursor;
    }
  }

  document.addEventListener('click', (e) => {
    if (!e.isTrusted || e.button !== 0 || !(e.ctrlKey || e.metaKey)) return;

    const link = e.target.closest('a[href]');
    if (!link) return;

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
