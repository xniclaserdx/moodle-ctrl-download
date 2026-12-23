# Ctrl+Click Download

Yeah, I know why you're here. Your prof uses Moodle like Google Drive. You just wanted to download the slides, and now you've got 14 PDF tabs open.

**Ctrl+click** a file link in Moodle to download it directly. On a Mac, use **Cmd+click**. Regular clicks still work as usual.

## How it works

The extension recognizes Moodle pages automatically, even if your school calls its site something else. It handles resource links and direct file links on the same site.

- The link dims while the extension fetches the file.
- The extension uses the filename supplied by Moodle. If Moodle omits it, the extension uses the last part of the file URL.
- If the request fails or Moodle returns an HTML page, such as a login page, the extension tries to open the original link in a new tab.

## Privacy

The extension needs access to HTTPS pages to recognize Moodle on different domains. It checks for Moodle page layouts and assets locally and only listens for clicks on pages it recognizes.

Downloads use your existing Moodle session. The extension stores no login credentials and includes no analytics or tracking.
