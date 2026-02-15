# BasicBreeze

[日本語](./README.ja.md)

Chrome Extension for automatic Basic Authentication. Register domain credentials locally, and BasicBreeze handles authentication automatically when you visit those domains.

## Features

- Domain-based automatic Basic Authentication (supports port-specific matching like `localhost:3000`)
- Credentials stored locally only (chrome.storage.local)
- No internet connection required
- Inline editing and deletion with confirmation

## Setup

```bash
npm install
npm run build
```

## Install in Chrome

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `dist/` directory inside this project

## Usage

1. Click the BasicBreeze icon in the toolbar
2. Enter a domain (e.g. `example.com` or `localhost:3000`), username, and password
3. Click "Add"
4. Visit the domain — Basic Authentication is handled automatically

## Security considerations

- **Credentials are stored in plaintext** in `chrome.storage.local`. Chrome does not encrypt extension storage by default. Anyone with access to your machine (or malware with storage access) may be able to read saved credentials.
- **No authentication is required** to view or edit entries. Anyone who can open this extension’s popup (i.e. anyone using the same Chrome profile) can see and change all saved domains, usernames, and passwords. Use with care on shared devices.
- This extension requests **host permission for all URLs** (`<all_urls>`) so it can provide Basic Auth only for the domains you register. The extension does not send your data elsewhere; the broad permission is required for the feature.

## Note

This extension was entirely created with AI (Claude Code by Anthropic).
