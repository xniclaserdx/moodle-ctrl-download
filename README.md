# Ctrl+Click Download

Hold **Ctrl** (**Cmd** on macOS) and left-click a file link in Moodle™ to download it directly. Regular clicks work as usual.

This browser extension is designed for Chrome, Edge, and Brave. It defaults to `moodle.hsnr.de`.

## Installation

1. Download the repository from GitHub using **Code > Download ZIP** and extract the archive.
2. Open `chrome://extensions` in Chrome, `edge://extensions` in Edge, or `brave://extensions` in Brave.
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Reload any open Moodle tabs.

## How it works

The extension handles Moodle resource links (`/mod/resource/view.php`) and direct file links (`/pluginfile.php/`) on the same origin as the current page.

- The link dims while the extension fetches the file.
- The extension uses the filename supplied by Moodle. If Moodle omits it, the extension uses the last part of the file URL.
- If the request fails or Moodle returns an HTML page, such as a login page, the extension tries to open the original link in a new tab.

## Use another Moodle site

In `manifest.json`, replace the URL pattern in `content_scripts[0].matches` with the one for your Moodle site. For example, the following array matches `moodle.example.org` over HTTPS.

```json
["https://moodle.example.org/*"]
```

Reload the extension on your browser's extensions page, then refresh your Moodle tabs.

## Privacy

The extension runs only on pages that match the configured URL pattern. It uses your existing Moodle session to request files and stores no login credentials. It contains no analytics or tracking code.

## Attribution

This is an independent project unaffiliated with Hochschule Niederrhein or Moodle Pty Ltd.

The word Moodle and associated Moodle logos are trademarks or registered trademarks of Moodle Pty Ltd or its related affiliates.
