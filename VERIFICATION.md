# Verification record

Environment: Windows, DeepSeek Harness Desktop `0.3.0-rc.4`, profile `desktop`, default model configuration in the development workspace. The Desktop Web listener stayed on `127.0.0.1:53683` (ephemeral loopback port chosen by DSH).

## 0.4.0-rc.2 and 0.4.1-alpha.1 compatibility checks

The manifest supports DeepSeek Harness `0.4.0-rc.2` and `0.4.1-alpha.1` (`^0.4.0-rc.2 || ^0.4.1-alpha.1`). Live checks below are the original `0.3.0-rc.4` record; the newer compatibility work was verified against the installed `0.4.0-rc.2` Desktop runtime and the `0.4.1-alpha.1` packages.

- Read the target upgrade guides: `agent-preset-select`, `cordis-bail-result`, `cordis-fiber-error`, `cordis-fiber-liveness`, `cordis-fiber-signal`, `deepseek-credential-sources`, `file-creation-mode`, `local-shell-providers`, and `pi-ai-1-12-model-catalog`.
- Audited Host and Client. The plugin uses no removed deepseekAccount APIs, `ctx.plugin`, `CordisError`/`INACTIVE_EFFECT`, `fiber.uid`/`assertActive`, `isBailed`, `agentPresets.recompose`, shell-local providers, DSH filesystem writes, SSH hosts, pi-ai/OAR configuration, or tool-call annotation surface.
- Migrated client service injections to colon-associated names `remote:deviceHub` and `remote:remoteConnection`; property access remains `scope.remote.remoteConnection`. Rebuilt `client.js` from `src/client.template.js`.
- Updated `engines.dsh` and the manifest validator to `^0.4.0-rc.2 || ^0.4.1-alpha.1`.
- `node scripts/build-client.mjs`, `node scripts/validate.mjs`, and syntax checks passed (102 English/Chinese UI strings; 13 package file patterns).
- Package-level check against `@deepseek-ai/cordis@4.3.1-alpha.1` and `@deepseek-ai/dsh-client-connection@0.4.1-alpha.1`: the gateway advertised its LAN origin, added and removed its temporary authority in the live `trustedHosts` array while preserving an existing entry, restored `getAdvertisedUrl`, registered and removed the status route, and the new connection trust fence accepted the LAN authority.
- SemVer check: `^0.4.0-rc.2 || ^0.4.1-alpha.1` accepts `0.4.0-rc.2`, `0.4.0`, `0.4.1-alpha.1`, `0.4.1`, and `0.4.2`; it rejects `0.3.0-rc.4` and `0.5.0`.
- Live `0.4.0-rc.2` check: after widening the range, `plugin_manager` re-enabled the bundle with `application: "applied"`; the Config directory contained `include:desktop-remote-connection`, the Client `settings.section` slot listed `desktop-remote-connection` as active, and the running Web GUI URL changed to `http://172.26.30.44:43721/`, the LAN origin advertised by this plugin, confirming the host gateway loaded.
- No live `0.4.1-alpha.1` Desktop UI session was performed; that release is covered by the package-level checks above.

## Exercised

- **Bundle installation and activation**: installed in the `desktop` profile via `plugin_manager`; re-enabling the row recomposed the Host and Client halves. Live Config inspection showed the `include:desktop-remote-connection` entry, and the Client `settings.section` slot contained the active `desktop-remote-connection` occupant.
- **Desktop UI**: after a page refresh, **设置** showed the new **远程连接** section. The panel rendered the access address, warnings, QR card, pairing-request card, paired-device list and footer without hitting the render error boundary. The live UI was verified in Simplified Chinese; English and Chinese dictionaries have identical key sets.
- **LAN gateway**: the plugin-owned listener bound to `192.168.1.174:43721`; the DSH Host process owned both that socket and the unchanged loopback listener. `GET /` through the LAN address returned HTTP 401 with DSH's built-in login/pairing document and `pairing/client.js`; it did not return the authenticated app.
- **Gateway status**: `GET /__desktop_remote_connection__/status` returned `active: true`, `url: http://192.168.1.174:43721/`, and upstream `http://127.0.0.1:53683` to an authenticated owner; the same URL returned 401 without credentials.
- **Login link**: the built-in owner-only link read succeeded and enabled the **复制登录链接** button. The clipboard write itself was not exercised so that no reusable token was left on the system clipboard during testing.
- **QR login**: selecting **生成二维码** produced a locally rendered SVG QR graphic, an expiry countdown and the private-code warning. Selecting **取消** cleared the pending ticket from the UI. A live directory row for an Android Chrome browser was observed online while testing; no QR content from this test was logged or persisted.
- **Pairing approval and authenticated remote access**: a synthetic pairing ticket was created through the LAN gateway with the built-in public `pairing/request` endpoint. The Desktop panel showed the same pairing code and source IP, then removed the row and announced success after **批准** was invoked. `pairing/status` returned `completed` and issued the Remote cookie. That cookie successfully called the authenticated status endpoint (HTTP 200) and loaded the authenticated app root (HTTP 200 with `__DSH_BOOT__`).
- **Cleanup**: the synthetic pairing login was revoked through the built-in Remote login issuer (`state: revoked`, result `completed`); the same cookie then received HTTP 401. The temporary test credential, debug endpoint and diagnostics files were removed. No synthetic test device remained listed.
- **Packaging**: the standalone npm-format tarball was extracted into a clean temporary directory, its `scripts/validate.mjs` passed, and rebuilding `client.js` there matched the delivered build byte-for-byte. The zip contains the same 16 files under one `dsh-desktop-remote-connection/` folder. Static validation checked manifest exports/files, engine range, metadata, all 102 English/Chinese UI strings and their placeholders, the local QR encoder marker and absence of development-only host code.

## UX review follow-up

An independent read-only UX review was run against the final bundle. Its substantive findings were addressed and the resulting build was reloaded and checked again:

- `host: auto` now considers only private/shared-space IPv4 addresses; a machine with only a public address must opt in by setting `host` explicitly. Explicit non-private hosts are logged as a warning and produce an in-panel exposure notice. The default still bound `192.168.1.174` in this environment.
- State colours are no longer used as small foreground text. Success, warning and error surfaces use tinted backgrounds and state-coloured accents with `label-primary` text; online/pairing pills use tinted backgrounds with coloured dots.
- The login-link hint now says the link is reusable and correctly refers to the copy button above and QR code below. The bundled card and primary-button styles follow the neighbouring DSH settings card/primary treatment with token fallbacks.
- The Desktop device list shows an in-product read-only explanation and points to a recognized browser for sign-out.
- Gateway failures show the recovery hint and a **Refresh status** action; the error boundary shows only a localized failure message and logs details to the console; pairing decision notices receive keyboard focus after their row is removed.
- After rebuilding and reloading, the live panel rendered again in Chinese with the new read-only note, updated copy and no error boundary. Static validation now reports 102 matching English/Chinese UI strings.

## Not exercised or limited

- Real phone-to-host traffic beyond observing the directory's Android Chrome entry and performing the synthetic authenticated request above. The network path was exercised locally against the LAN IP, not from a physically separate device.
- Clipboard contents after **复制登录链接** were not inspected.
- Rendered icon and English UI appearance were not visually verified because window screenshots were unavailable to this session. SVG/XML validity, manifest exports, metadata files and locale key parity were checked.
- Device sign-out from the Desktop window is intentionally not offered: DSH's private Desktop credential is not bound as a Device Hub device, and the built-in owner-only sign-out endpoint requires an identified managing device. The paired-device list itself was verified.
- No public-internet exposure, NAT traversal, VPN or TLS reverse proxy was tested or is provided by the plugin.
