# Vesktop Overlay (Linux)

An Electron-based desktop overlay that mirrors Discord's proprietary overlay features for the Chromium-based Vesktop client on Linux. The overlay connects through Discord's IPC/RPC interface, stays always-on-top, and offers voice controls, notifications, and click-through mode for gaming.

## Features
- Always-on-top, transparent overlay window with blur background.
- Hotkeys that match Discord's overlay behavior:
  - **Ctrl/Cmd+Shift+O** to toggle overlay visibility.
  - **Ctrl/Cmd+Shift+M** to mute/unmute.
  - **Ctrl/Cmd+Shift+D** to deafen/undeafen.
- Voice channel roster with mute/deafen state indicators.
- Recent notification feed from Discord.
- Click-through toggle and theme selection (system/dark/light).
- Reconnect logic that keeps the overlay alive when Vesktop/Discord IPC resets.

## Running
1. Ensure Vesktop/Discord is running on the same user session so IPC sockets are available.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the overlay (development):
   ```bash
   npm run start:dev
   ```
   The window is transparent, frameless, and always-on-top. Use **Ctrl/Cmd+Shift+O** to show/hide it.

## Notes
- The overlay uses the public Discord RPC/IPC bridge, so it works with Vesktop (Chromium) without injecting code into the client.
- The `APPLICATION_ID` in `src/discord/client.js` is a generic Discord RPC app ID. You can replace it with your own if you want application-specific presence text.
- The UI intentionally avoids bundlers to make it easy to tweak; all renderer assets live in `src/renderer`.
- To package for distribution, you can wire your preferred Electron packager (e.g., `electron-builder`) and point it at `src/main.js`.
