# Desktop Remote Connection

[![Build and release](https://github.com/rainy-juzixiao/dsh-desktop-remote-connection/actions/workflows/build.yml/badge.svg)](https://github.com/rainy-juzixiao/dsh-desktop-remote-connection/actions/workflows/build.yml)

A standalone DeepSeek Harness Desktop bundle that adds a working **Settings → Remote connection** page and a loopback-preserving LAN gateway for the built-in browser sign-in features.

Targets DeepSeek Harness **0.4.1-alpha.1** on Windows. The live Desktop checks in [VERIFICATION.md](VERIFICATION.md) were run on 0.3.0-rc.4; the 0.4.1-alpha.1 migration is covered by automated and package-level checks.

## What it enables

DeepSeek Harness already ships the Remote Connection and Device Hub services, but Desktop starts its Web server on `127.0.0.1` with an ephemeral port and intentionally skips the built-in Remote Connection settings page. This bundle fixes both gaps without replacing DSH's authentication:

- **Remote access address**: a TCP gateway on a concrete LAN address forwards HTTP, streaming responses and WebSocket upgrades to the existing loopback Web server. The built-in Web server itself is never rebound to `0.0.0.0`.
- **QR code sign-in**: generates a one-time QR code with the built-in Remote Connection ticket service. The code is rendered locally by the bundled MIT-licensed QR encoder; no online QR service is used.
- **Login link**: reads the built-in owner-only login link in memory and copies it to the clipboard on demand.
- **Pairing requests**: shows the built-in pending requests with the pairing code, source IP and Approve / Deny actions. On the other device, open the access address and choose **Request pairing**.
- **Paired devices**: shows the Device Hub directory with online/offline state and last sign-in time.
- **Diagnostics**: explains gateway problems such as a missing LAN address, an occupied port or an invalid configuration.

All authentication, pairing decisions, QR redemption, cookies, device identity and live presence are handled by DSH's own `remoteConnection` and `deviceHub` services. The bundle only adds the reachable LAN transport and the missing Desktop UI.

## Requirements

- DeepSeek Harness Desktop `0.4.1-alpha.1` (the manifest accepts compatible `^0.4.1-alpha.1` releases).
- The other device must be able to reach this computer's LAN address on the chosen TCP port. No tunnel, relay, NAT traversal or UPnP is implemented.
- The Desktop executable/or the chosen port must be allowed through the operating-system firewall on private networks if the other device cannot connect.

## Install

The profile `desktop` on the development machine already has this bundle installed and enabled.

To install the delivered directory on another Desktop profile:

1. Open **Plugins** in DSH Desktop and choose **Add plugin**, then pick this directory.
2. Ensure **Desktop Remote Connection** is enabled.
3. Refresh the Desktop page (or reopen the app). The Settings navigation then includes **远程连接** / **Remote connection**.

From an agent session, the equivalent plugin-manager operation is `install_bundle` with the absolute path of this directory. The package is linked in place with no dependencies, install scripts or build step at install time.

If upgrading from an earlier experimental version of this same package, re-enabling the row and refreshing the Desktop page is enough. The built client module is plain JavaScript; `pnpm build` is only needed when editing `src/client.template.js`.

## Use

1. On the Desktop, open the account menu → **Settings** → **Remote connection**.
2. Confirm the **Access address** is a LAN URL such as `http://192.168.x.x:43721/` and no gateway error is shown.
3. Choose one of these sign-in paths on the other device:
   - **QR**: select **Create QR code** and scan the displayed code.
   - **Login link**: select **Copy login link** and paste it into the browser on the other device. The link carries reusable owner credentials until the Host restarts and must stay private.
   - **Pairing request**: open the access address on the other device, choose **Request pairing**, then compare the displayed code here under **Pairing requests** and select **Approve**.
4. The signed-in browser appears under **Paired devices** with its connection state.

Opening the access address without credentials shows the built-in DSH login / pairing page. It does not expose the app or its API.

## Configuration

The defaults are in `cordis.patch.yml`:

```yaml
- insert:
    - id: desktop-remote-connection
      name: '@local/desktop-remote-connection'
      config:
        host: auto          # or a concrete IPv4/IPv6 literal of a local network interface
        port: 43721         # 0 picks a free port, but changes the login origin on restart
```

To override them persistently, add a profile patch row for `desktop-remote-connection` with a complete `config` object:

```yaml
- id: desktop-remote-connection
  config:
    host: 192.168.1.174
    port: 43721
```

`host: auto` only considers private/shared-space IPv4 addresses (RFC1918 and `100.64.0.0/10`) and ranks real interfaces ahead of virtual adapters such as vEthernet/WSL, VMware and Tailscale. If no such address exists, the gateway refuses to start; a public address is never selected automatically. To use a VPN address or a specific adapter, set `host` explicitly. An explicitly configured non-private address is allowed as an advanced opt-in, logged as a warning, and flagged in the Settings panel because it exposes the gateway beyond the local network.

A fixed port is recommended: DSH Remote browser cookies are bound to the advertised authority (scheme + host + port). Changing the port or address requires signing in again on devices that used the old origin.

## Security and limitations

- **LAN HTTP only.** Login credentials and cookies travel without TLS. Use this only on a trusted private network or a VPN; do not forward the port from the public Internet. A future TLS reverse proxy would need its own trusted-host configuration and is not provided here.
- **Full owner access.** The access address plus a copied login link, QR code or approved pairing grants the same owner authority as the Desktop app, including agent tools. Treat these credentials like the Desktop window itself.
- **No public tunnel or automatic public listener.** The plugin does not create a cloud relay, UPnP mapping or NAT traversal. `host: auto` only binds a private/shared-space LAN address. An explicitly configured public address is an advanced opt-in and is warned about; do not use it without a firewall/VPN and TLS. A VPN that lets the other device reach the LAN address is the supported way to connect from outside the local network.
- **Scoped mutation while active.** The Host half temporarily adds only its own `host:port` authority to the built-in connection trust list and temporarily overrides the advertised URL used by the Remote Connection service. Both changes are restored when the plugin unloads; the built-in listener stays bound to `127.0.0.1`.
- **Gateway lifecycle.** Disabling the plugin closes the LAN listener and clears its runtime trust entry. The built-in Remote Connection service, its settings and already-issued credentials are owned by DSH; a valid credential can be used again if the plugin is re-enabled on the same origin before the credential expires.
- **Desktop device-list limitation.** The Desktop window authenticates with DSH's private Desktop credential and is not identified as a Device Hub device. The built-in owner-only device sign-out endpoint requires the managing browser itself to be a recognized device, so the Desktop panel is a read-only paired-device list. To sign out another device, use the built-in Remote Connection settings from a recognized signed-in browser (for example the paired phone/computer).
- **Credentials stay in memory.** The login link and QR ticket are held only by the React page for the active Settings visit and are never logged, sent to another service or persisted by this plugin. The QR encoder is bundled locally.
- **No telemetry.** This plugin adds no analytics or network requests beyond the gateway traffic to the local DSH Web server and the built-in Remote Connection RPC calls.

## Uninstall

Remove **Desktop Remote Connection** in **Plugins** (or use `remove_bundle`). Removing the bundle unloads the Host gateway, restores the advertised URL and trust list, removes the Settings entry, and removes the generated profile dependency/link.

## Files

- `index.js` — Host gateway, runtime trust/advertised-URL scope and status endpoint.
- `client.js` — built browser module with the Settings panel and local QR rendering; generated from `src/client.template.js`.
- `cordis.patch.yml` — bundle patch inserting the Host row and default config.
- `locale/en.json`, `locale/zh.json` — Plugin Manager metadata.
- `icon.svg` — original plugin icon.
- `THIRD_PARTY_NOTICES.md`, `vendor/qrcode.js` — MIT-licensed QR encoder attribution and source.
- `VERIFICATION.md` — what was exercised in the current Desktop environment and what remains limited.

## CI and versioned releases

The GitHub Actions workflow in `.github/workflows/build.yml` runs on pushes to `main`, matching `v*` tag pushes, and manual dispatches. It reads the version from `package.json`, rebuilds `client.js`, verifies the committed browser module is up to date, runs static validation, packages the versioned standalone `.tgz` and `.zip`, writes `SHA256SUMS.txt`, uploads them as workflow artifacts, and creates or updates GitHub Release `v<version>` with those assets. Versions containing a SemVer prerelease suffix are published as prereleases.

To release a new version, update `version` in `package.json`, run `npm run build` if client sources changed, commit, and push to `main`. The release job creates the matching tag from that commit and publishes the assets. A manually pushed `v*` tag must equal `v<package.json version>` or the workflow fails. The source repository is <https://github.com/rainy-juzixiao/dsh-desktop-remote-connection>.

## Development

```sh
node scripts/build-client.mjs
node --check client.js
node --check index.js
```

The bundle has no runtime npm dependencies. `vendor/qrcode.js` is the verbatim MIT-licensed `qrcode-generator` 2.0.4 browser build.
