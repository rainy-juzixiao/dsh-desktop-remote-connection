/**
 * Desktop Remote Connection — Client half.
 *
 * DSH Desktop intentionally skips the built-in Remote Connection settings UI,
 * so this panel uses the still-mounted built-in Remote methods directly:
 * remoteConnection (status/create/cancel/loginUrl/pairingRequests/decidePairing)
 * and deviceHub (list/requestLogout). No credentials are persisted or logged.
 */
window.__ModuleLoader__.load({
  id: '@local/desktop-remote-connection',
  factory(require) {
    /* __QRCODE_GENERATOR__ */

    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    const NS = 'desktopRemoteConnection'

    const en = {
      title: 'Remote connection',
      intro: 'Sign in to this desktop from your phone or another computer on the same local network.',
      loading: 'Loading remote connection…',
      loadFailed: 'Could not load remote connection settings.',
      renderFailed: 'The Remote connection panel could not be displayed.',
      retry: 'Retry',
      refreshStatus: 'Refresh status',
      gatewayTitle: 'Desktop LAN gateway',
      gatewayInactive: 'The desktop LAN gateway is not running.',
      gatewayNoLan: 'No private LAN IPv4 address was found. Set config.host explicitly to a reachable local network address in the plugin configuration.',
      gatewayPortInUse: 'The configured gateway port is already in use. Choose another port in the plugin configuration.',
      gatewayInvalidConfig: 'The gateway configuration is invalid. Check config.host and config.port.',
      gatewayListenFailed: 'The gateway could not listen on the configured address. Check the network address and port permissions.',
      gatewaySetupFailed: 'The gateway started, but the built-in Remote Connection service could not use its address.',
      gatewayServerError: 'The gateway stopped unexpectedly.',
      gatewayGeneric: 'The desktop LAN gateway could not start. Check the plugin configuration and logs.',
      gatewayReloadHint: 'After fixing the configuration, disable and re-enable this plugin (or restart DeepSeek Harness), then refresh this status.',
      exposureTitle: 'Non-private address explicitly configured',
      exposureWarning: 'config.host is not a private LAN address. The gateway is reachable beyond the local network; restrict it with a firewall or VPN and use encryption.',
      'unreachable-host': 'The Remote Connection service does not currently advertise a reachable LAN address. Check the gateway error above and retry.',
      'untrusted-host': 'The Host does not trust the LAN address yet. Reload the plugin and try again.',
      addressTitle: 'Access address',
      addressDescription: 'Open this address on another device. It shows the built-in DeepSeek Harness sign-in and pairing page.',
      addressCopyHint: 'The address itself contains no login credentials. Use the copy button above for a reusable login link, or generate a QR code below.',
      linkButton: 'Copy login link',
      linkPreparing: 'Preparing link…',
      linkCopied: 'Login link copied.',
      copyFailed: 'Could not copy the link. Check clipboard permissions and try again.',
      linkUnavailable: 'Login links are not available right now. Use a QR code or request pairing instead.',
      linkWarningTitle: 'Keep this login link private',
      linkWarning: 'The link contains reusable sign-in credentials for this desktop until the app restarts. Send it only to your own devices.',
      httpWarning: 'HTTP sends login credentials without encryption. Use this only on a trusted local network.',
      qrTitle: 'QR code login',
      qrDescription: 'Scan this code with your phone camera to sign in without typing a link.',
      generate: 'Create QR code',
      regenerate: 'New QR code',
      creating: 'Creating QR code…',
      cancelling: 'Cancelling…',
      cancel: 'Cancel',
      qrLabel: 'One-time login QR code',
      qrWarningTitle: 'Keep this code private',
      qrWarning: 'Anyone who scans this code can sign in until it is used or expires.',
      expires: 'Expires in {seconds}s',
      ticketUsed: 'QR code used. Check the other device to confirm sign-in.',
      ticketExpired: 'This QR code expired. Create a new one to sign in.',
      ticketReplaced: 'This QR code was replaced by a newer one.',
      ticketCancelled: 'QR code cancelled.',
      ticketNone: 'The QR code is no longer pending.',
      qrCreateFailed: 'Could not create a QR code. Try again.',
      qrCancelFailed: 'Could not confirm cancellation. The code may still work; try cancelling again.',
      qrStatusFailed: 'Could not confirm this QR code’s status. It may still work; retry or cancel it.',
      pairingTitle: 'Pairing requests',
      pairingDescription: 'On the other device, open the access address and choose “Request pairing”. Compare the code shown there with the code here before approving.',
      pairingPermission: 'Approving gives that browser full access to this desktop, including approving other devices.',
      pairingCode: 'Pairing code',
      pairingSourceIp: 'Source IP',
      pairingUnknownIp: 'Unknown',
      pairingApprove: 'Approve',
      pairingDeny: 'Deny',
      pairingLoading: 'Loading pairing requests…',
      pairingEmpty: 'No pending pairing requests.',
      pairingReadFailed: 'Could not load pairing requests.',
      pairingApproved: 'Request approved. The other device can now sign in.',
      pairingDenied: 'Request denied.',
      pairingUnavailable: 'This request is no longer awaiting approval.',
      pairingDecisionFailed: 'Could not confirm your decision. Refresh the list before trying again.',
      devicesTitle: 'Paired devices',
      devicesDescription: 'Browsers and devices that have signed in to this desktop.',
      devicesLoading: 'Loading paired devices…',
      devicesReadFailed: 'Could not load paired devices.',
      devicesEmpty: 'No paired devices yet.',
      devicesReadOnlyNote: 'This list is read-only from the Desktop window. To sign out another device, open Settings → Remote connection in a recognized signed-in browser such as your paired phone or computer.',
      deviceCurrent: 'This device',
      devicePhone: 'Mobile device',
      deviceDesktop: 'Desktop client',
      deviceBrowser: 'Browser',
      deviceUnknown: 'Unknown device',
      deviceBrowserOn: '{browser} on {platform}',
      deviceKindOn: '{kind} on {platform}',
      deviceOnline: 'Online',
      deviceOffline: 'Offline',
      devicePairing: 'Pairing',
      deviceWaiting: 'Waiting for connection',
      deviceUnknownPresence: 'Connection unknown',
      deviceRecent: 'Last sign-in',
      deviceLogout: 'Sign out',
      deviceSigningOut: 'Signing out…',
      deviceLogoutConfirm: 'Sign out {name}?',
      deviceLogoutImpact: 'That device will need to sign in again to connect.',
      deviceConfirmAction: 'Sign out',
      deviceCancel: 'Cancel',
      logoutCompleted: 'Signed out {name}.',
      logoutPartial: 'Only some sessions on {name} were signed out.',
      logoutFailed: 'Could not sign out all sessions on {name}.',
      logoutUnknown: 'Could not confirm sign-out on {name}.',
      logoutNotFound: '{name} is no longer in the device list.',
      logoutInProgress: 'Sign-out is already in progress on {name}.',
      logoutNoKnownIssuer: 'No associated sign-ins were found for {name}.',
      logoutUnsupported: '{name} does not support remote sign-out.',
      logoutCurrentDevice: 'Use another device to sign out {name}.',
      logoutDeviceRequired: 'This browser must be recognized before it can sign out {name}.',
      footer: 'All sign-in checks, pairing approvals and device credentials are handled by DeepSeek Harness’s built-in Remote Connection service. The LAN gateway runs only while this plugin is enabled.',
    }

    const zh = {
      title: '远程连接',
      intro: '通过同一局域网中的手机或其他电脑登录此桌面端。',
      loading: '正在加载远程连接…',
      loadFailed: '无法加载远程连接设置。',
      renderFailed: '无法显示远程连接面板。',
      retry: '重试',
      refreshStatus: '刷新状态',
      gatewayTitle: '桌面端局域网入口',
      gatewayInactive: '桌面端局域网入口未运行。',
      gatewayNoLan: '未找到可用的私有局域网 IPv4 地址。请在插件配置中把 config.host 显式设置为对端可达的本地网络地址。',
      gatewayPortInUse: '配置的入口端口已被占用。请在插件配置中选择其他端口。',
      gatewayInvalidConfig: '入口配置无效。请检查 config.host 和 config.port。',
      gatewayListenFailed: '入口无法在配置的地址上监听。请检查网络地址和端口权限。',
      gatewaySetupFailed: '入口已启动，但内置远程连接服务无法使用该地址。',
      gatewayServerError: '入口意外停止。',
      gatewayGeneric: '桌面端局域网入口无法启动。请检查插件配置和日志。',
      gatewayReloadHint: '修复配置后，请停用并重新启用此插件（或重启 DeepSeek Harness），然后刷新此状态。',
      exposureTitle: '已显式配置非私有地址',
      exposureWarning: 'config.host 不是私有局域网地址。入口可被本地网络之外的设备访问；请用防火墙或 VPN 限制访问，并使用加密连接。',
      'unreachable-host': '当前远程连接服务没有公布可访问的局域网地址。请检查上方入口错误后重试。',
      'untrusted-host': 'Host 尚未信任此局域网地址。请重新加载插件后再试。',
      addressTitle: '访问地址',
      addressDescription: '在另一台设备上打开此地址，即可看到内置的 DeepSeek Harness 登录与设备配对页面。',
      addressCopyHint: '访问地址本身不包含登录凭据。可用上方的“复制登录链接”获取可重复使用的登录链接，或使用下方的二维码。',
      linkButton: '复制登录链接',
      linkPreparing: '正在准备链接…',
      linkCopied: '已复制登录链接。',
      copyFailed: '无法复制链接。请检查剪贴板权限后重试。',
      linkUnavailable: '当前无法使用登录链接。请改用二维码或配对申请。',
      linkWarningTitle: '请勿公开分享登录链接',
      linkWarning: '此链接包含可重复使用的登录凭据，在应用重启前均可凭链接登录。请仅发送给自己的设备。',
      httpWarning: 'HTTP 会明文传输登录凭据，请仅在可信的局域网中使用。',
      qrTitle: '二维码登录',
      qrDescription: '用手机相机扫描此二维码，无需输入链接即可登录。',
      generate: '生成二维码',
      regenerate: '重新生成',
      creating: '正在生成二维码…',
      cancelling: '正在取消…',
      cancel: '取消',
      qrLabel: '一次性登录二维码',
      qrWarningTitle: '请勿分享登录二维码',
      qrWarning: '二维码被使用或过期前，扫描它的人都可以登录。',
      expires: '{seconds} 秒后过期',
      ticketUsed: '二维码已使用，请在另一台设备上确认登录。',
      ticketExpired: '二维码已过期，请重新生成后再登录。',
      ticketReplaced: '此二维码已被新的二维码替换。',
      ticketCancelled: '已取消二维码。',
      ticketNone: '此二维码已不在待使用状态。',
      qrCreateFailed: '无法生成二维码，请重试。',
      qrCancelFailed: '无法确认是否已取消，此二维码可能仍然有效，请再次取消。',
      qrStatusFailed: '无法确认二维码状态，它可能仍然有效，请重试或取消。',
      pairingTitle: '配对申请',
      pairingDescription: '在另一台设备上打开访问地址并选择“申请配对”，核对两端配对码后再批准。',
      pairingPermission: '批准后，该浏览器将获得此桌面端的完整访问权限，也可以批准其他设备。',
      pairingCode: '配对码',
      pairingSourceIp: '来源 IP',
      pairingUnknownIp: '未知',
      pairingApprove: '批准',
      pairingDeny: '拒绝',
      pairingLoading: '正在加载配对申请…',
      pairingEmpty: '当前没有待审批的配对申请。',
      pairingReadFailed: '无法加载配对申请。',
      pairingApproved: '已批准申请，另一台设备现在可以登录。',
      pairingDenied: '已拒绝申请。',
      pairingUnavailable: '此申请已不在待审批状态。',
      pairingDecisionFailed: '无法确认审批结果，请刷新列表后再试。',
      devicesTitle: '已配对设备',
      devicesDescription: '已登录此桌面端的浏览器和设备。',
      devicesLoading: '正在加载已配对设备…',
      devicesReadFailed: '无法加载已配对设备。',
      devicesEmpty: '暂无已配对设备。',
      devicesReadOnlyNote: '桌面端窗口中的此列表为只读。如需退出其他设备，请在被设备目录识别的已登录浏览器（例如已配对的手机或电脑）中打开“设置 → 远程连接”。',
      deviceCurrent: '当前设备',
      devicePhone: '移动设备',
      deviceDesktop: '桌面客户端',
      deviceBrowser: '浏览器',
      deviceUnknown: '未知设备',
      deviceBrowserOn: '{platform} 上的 {browser}',
      deviceKindOn: '{platform} {kind}',
      deviceOnline: '在线',
      deviceOffline: '离线',
      devicePairing: '配对中',
      deviceWaiting: '等待连接',
      deviceUnknownPresence: '连接状态未知',
      deviceRecent: '最近登录',
      deviceLogout: '退出登录',
      deviceSigningOut: '正在退出…',
      deviceLogoutConfirm: '退出 {name} 的登录？',
      deviceLogoutImpact: '退出成功后，需要重新登录才能在该设备上访问。',
      deviceConfirmAction: '退出登录',
      deviceCancel: '取消',
      logoutCompleted: '已退出 {name}。',
      logoutPartial: '{name} 的部分登录已退出，其他登录未能确认。',
      logoutFailed: '未能完成 {name} 的退出登录。',
      logoutUnknown: '无法确认 {name} 的退出结果。',
      logoutNotFound: '{name} 已不在设备列表中。',
      logoutInProgress: '{name} 正在退出登录。',
      logoutNoKnownIssuer: '未找到 {name} 的相关登录。',
      logoutUnsupported: '{name} 不支持远程退出登录。',
      logoutCurrentDevice: '请在另一台设备上退出 {name} 的登录。',
      logoutDeviceRequired: '识别出当前浏览器后才能退出 {name} 的登录。',
      footer: '所有登录验证、配对审批和设备凭据都由 DeepSeek Harness 内置的远程连接服务处理。局域网入口仅在启用此插件时运行。',
    }

    const CSS = `
.drc-panel{display:flex;flex-direction:column;gap:16px;width:100%;max-width:720px;min-width:0;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px}
.drc-panel *{box-sizing:border-box}
.drc-header{display:flex;flex-direction:column;gap:4px;min-width:0}
.drc-title{margin:0;font-size:16px;line-height:24px;font-weight:500}
.drc-intro{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.drc-card{display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0;border:0.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-settings-card-fill,var(--dsw-alias-bg-layer-2))}
.drc-card-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;min-width:0}
.drc-card-title{margin:0;font-size:14px;line-height:22px;font-weight:500}
.drc-desc{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;overflow-wrap:anywhere}
.drc-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.drc-btn{appearance:none;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;line-height:20px;padding:4px 10px;min-height:28px;cursor:pointer;white-space:nowrap}
.drc-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary)}
.drc-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.drc-btn:disabled{opacity:0.55;cursor:default}
.drc-btn-primary{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-foreground);background:var(--dsw-alias-brand-primary);font-weight:500}
.drc-btn-primary:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 88%,var(--dsw-alias-label-primary))}
.drc-btn-danger{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 14%,var(--dsw-alias-bg-base))}
.drc-link-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.drc-url{display:flex;align-items:center;flex:1 1 240px;min-width:0;height:28px;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:6px;overflow:hidden}
.drc-url code{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:20px}
.drc-notice{margin:0;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.drc-notice:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.drc-success{padding:8px 10px;border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 35%,transparent);border-left:3px solid var(--dsw-alias-state-success-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary)}
.drc-error{margin:0;padding:8px 10px;border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent);border-left:3px solid var(--dsw-alias-state-error-primary);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.drc-caution{display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border:0.5px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 40%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,var(--dsw-alias-bg-base))}
.drc-caution-mark{flex:none;width:8px;height:8px;margin-top:6px;border-radius:50%;background:var(--dsw-alias-state-warn-primary)}
.drc-caution-title{margin:0 0 2px;font-weight:500;overflow-wrap:anywhere}
.drc-caution-text{margin:0;overflow-wrap:anywhere}
.drc-qr-wrap{display:flex;justify-content:center}
.drc-qr{display:block;width:240px;max-width:100%;height:auto;aspect-ratio:1/1;border-radius:8px;background:#fff}
.drc-countdown{margin:0;text-align:center;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.drc-request{display:flex;align-items:center;flex-wrap:wrap;gap:12px;min-width:0;padding:12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px}
.drc-request-details{display:flex;flex:1 1 180px;flex-direction:column;gap:4px;min-width:0}
.drc-identity{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.drc-label{color:var(--dsw-alias-label-secondary)}
.drc-code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:16px;line-height:24px;letter-spacing:2px;font-variant-numeric:tabular-nums}
.drc-meta{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.drc-device-list{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.drc-device{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding:12px 0;border-top:0.5px solid var(--dsw-alias-border-l1)}
.drc-device:first-child{padding-top:0;border-top:0}
.drc-device:last-child{padding-bottom:0}
.drc-device-main{display:flex;flex:1 1 220px;flex-direction:column;gap:2px;min-width:0}
.drc-device-line{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.drc-device-name{font-size:14px;line-height:22px;font-weight:500;overflow-wrap:anywhere}
.drc-pill{display:inline-flex;align-items:center;gap:5px;padding:0 6px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;white-space:nowrap}
.drc-pill::before{content:'';flex:none;width:4px;height:4px;border-radius:50%;background:currentColor}
.drc-pill-online{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,var(--dsw-alias-bg-base))}
.drc-pill-online::before{background:var(--dsw-alias-state-success-primary)}
.drc-pill-pairing{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 18%,var(--dsw-alias-bg-base))}
.drc-pill-pairing::before{background:var(--dsw-alias-state-warn-primary)}
.drc-confirm{display:flex;flex:1 1 100%;flex-direction:column;gap:8px;padding:10px 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base)}
.drc-loading{display:flex;align-items:center;gap:8px;color:var(--dsw-alias-label-secondary)}
.drc-spinner{width:12px;height:12px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:drc-spin .8s linear infinite}
.drc-footer{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
@keyframes drc-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.drc-spinner{animation:none}}
`

    function LoadingLine({ label }) {
      return h('div', { className: 'drc-loading', role: 'status' },
        h('span', { className: 'drc-spinner', 'aria-hidden': 'true' }),
        h('span', null, label))
    }

    function Caution({ title, text }) {
      return h('div', { className: 'drc-caution', role: 'note' },
        h('span', { className: 'drc-caution-mark', 'aria-hidden': 'true' }),
        h('div', null,
          title ? h('p', { className: 'drc-caution-title' }, title) : null,
          h('p', { className: 'drc-caution-text' }, text)))
    }

    async function copyText(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text)
          return true
        }
      } catch {}
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        area.style.pointerEvents = 'none'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        return ok
      } catch {
        return false
      }
    }

    function gatewayText(t, code) {
      switch (code) {
        case 'no-lan-address': return t('gatewayNoLan')
        case 'port-in-use': return t('gatewayPortInUse')
        case 'invalid-config': return t('gatewayInvalidConfig')
        case 'listen-failed': return t('gatewayListenFailed')
        case 'setup-failed': return t('gatewaySetupFailed')
        case 'server-error': return t('gatewayServerError')
        default: return t('gatewayGeneric')
      }
    }

    function QrGraphic({ value, label }) {
      let model
      try {
        const qr = qrcode(0, 'M')
        qr.addData(value)
        qr.make()
        const count = qr.getModuleCount()
        const margin = 4
        const size = count + margin * 2
        let d = ''
        for (let row = 0; row < count; row += 1) {
          for (let col = 0; col < count; col += 1) {
            if (qr.isDark(row, col)) d += `M${col + margin} ${row + margin}h1v1h-1z`
          }
        }
        model = { d, size }
      } catch {
        return null
      }
      return h('svg', {
        className: 'drc-qr', viewBox: `0 0 ${model.size} ${model.size}`,
        role: 'img', 'aria-label': label, shapeRendering: 'crispEdges',
      },
      h('rect', { width: model.size, height: model.size, fill: '#ffffff' }),
      h('path', { d: model.d, fill: '#000000' }))
    }

    function formatPairingCode(code) {
      const value = String(code ?? '')
      return value.length === 8 ? `${value.slice(0, 4)} ${value.slice(4)}` : value
    }

    function ticketNoticeKey(state) {
      switch (state) {
        case 'used': return 'ticketUsed'
        case 'expired': return 'ticketExpired'
        case 'replaced': return 'ticketReplaced'
        case 'cancelled': return 'ticketCancelled'
        case 'none': return 'ticketNone'
        default: return null
      }
    }

    function AddressCard({ t, rc, status }) {
      const [linkState, setLinkState] = useState('loading')
      const linkRef = useRef(null)
      const [copied, setCopied] = useState(false)
      const [copyError, setCopyError] = useState(false)

      useEffect(() => {
        let cancelled = false
        linkRef.current = null
        setCopied(false)
        setCopyError(false)
        if (status.loginUrlAllowed !== true) {
          setLinkState('unavailable')
          return () => { cancelled = true }
        }
        setLinkState('loading')
        let request
        try { request = rc.loginUrl() } catch { request = Promise.reject(new Error('loginUrl failed')) }
        Promise.resolve(request).then((result) => {
          if (cancelled) return
          if (result && result.ok) {
            linkRef.current = result.value
            setLinkState('ready')
          } else {
            setLinkState('unavailable')
          }
        }).catch(() => { if (!cancelled) setLinkState('unavailable') })
        return () => {
          cancelled = true
          linkRef.current = null
        }
      }, [rc, status.url, status.loginUrlAllowed])

      const copy = useCallback(async () => {
        if (linkState !== 'ready' || linkRef.current === null) return
        const ok = await copyText(linkRef.current)
        if (ok) { setCopied(true); setCopyError(false) } else { setCopied(false); setCopyError(true) }
      }, [linkState])

      const http = status.url.startsWith('http:')
      return h('section', { className: 'drc-card', 'aria-label': t('addressTitle') },
        h('div', { className: 'drc-card-head' }, h('h3', { className: 'drc-card-title' }, t('addressTitle'))),
        h('p', { className: 'drc-desc' }, t('addressDescription')),
        h('div', { className: 'drc-link-row' },
          h('div', { className: 'drc-url' }, h('code', null, status.url)),
          h('button', {
            type: 'button', className: 'drc-btn drc-btn-primary',
            disabled: linkState !== 'ready', onClick: copy,
          }, linkState === 'loading' ? t('linkPreparing') : t('linkButton'))),
        h('p', { className: 'drc-desc' }, t('addressCopyHint')),
        linkState === 'unavailable' ? h('p', { className: 'drc-notice', role: 'status' }, t('linkUnavailable')) : null,
        copied ? h('p', { className: 'drc-notice drc-success', role: 'status' }, t('linkCopied')) : null,
        copyError ? h('p', { className: 'drc-error', role: 'alert' }, t('copyFailed')) : null,
        h(Caution, { title: t('linkWarningTitle'), text: t('linkWarning') }),
        http ? h('p', { className: 'drc-notice' }, t('httpWarning')) : null)
    }

    function QrCard({ t, rc, status }) {
      const [ticket, setTicket] = useState(null)
      const [busy, setBusy] = useState(null)
      const [notice, setNotice] = useState(null)
      const [error, setError] = useState(null)
      const [remaining, setRemaining] = useState(0)
      const deadlineRef = useRef(0)

      useEffect(() => {
        if (ticket === null) return undefined
        const update = () => {
          const seconds = Math.max(0, Math.ceil((deadlineRef.current - performance.now()) / 1000))
          setRemaining(seconds)
          if (seconds <= 0) {
            setTicket(null)
            setNotice('ticketExpired')
            setError(null)
          }
        }
        update()
        const timer = setInterval(update, 1000)
        return () => clearInterval(timer)
      }, [ticket?.id])

      useEffect(() => {
        if (ticket === null) return undefined
        let cancelled = false
        let timer
        const delay = Math.max(250, status.pollIntervalMs || 1000)
        const poll = async () => {
          try {
            const result = await rc.status(ticket.id)
            if (cancelled) return
            if (result && result.ok) {
              const state = result.value.ticket
              if (state !== 'pending') {
                setTicket(null)
                setNotice(ticketNoticeKey(state) || 'ticketNone')
                setError(null)
                return
              }
              setError(null)
            } else {
              setError('qrStatusFailed')
            }
          } catch {
            if (!cancelled) setError('qrStatusFailed')
          }
          if (!cancelled) timer = setTimeout(poll, delay)
        }
        timer = setTimeout(poll, delay)
        return () => { cancelled = true; clearTimeout(timer) }
      }, [ticket?.id, rc, status.pollIntervalMs])

      const create = useCallback(async () => {
        if (busy !== null || status.availability !== 'available') return
        setBusy('creating')
        setTicket(null)
        setNotice(null)
        setError(null)
        try {
          const result = await rc.create()
          if (result && result.ok) {
            deadlineRef.current = performance.now() + result.value.lifetimeMs
            setRemaining(Math.max(0, Math.ceil(result.value.lifetimeMs / 1000)))
            setTicket(result.value)
          } else {
            setError('qrCreateFailed')
          }
        } catch {
          setError('qrCreateFailed')
        } finally {
          setBusy(null)
        }
      }, [busy, rc, status.availability])

      const cancel = useCallback(async () => {
        if (busy !== null || ticket === null) return
        setBusy('cancelling')
        setError(null)
        try {
          const result = await rc.cancel(ticket.id)
          if (result && result.ok) {
            setTicket(null)
            setNotice(ticketNoticeKey(result.value) || 'ticketCancelled')
          } else {
            setError('qrCancelFailed')
          }
        } catch {
          setError('qrCancelFailed')
        } finally {
          setBusy(null)
        }
      }, [busy, ticket, rc])

      const http = status.url.startsWith('http:')
      const showTicket = ticket !== null && busy === null
      const label = busy === 'creating' ? t('creating') : busy === 'cancelling' ? t('cancelling') : ticket === null ? t('generate') : t('regenerate')
      return h('section', { className: 'drc-card', 'aria-label': t('qrTitle') },
        h('div', { className: 'drc-card-head' },
          h('h3', { className: 'drc-card-title' }, t('qrTitle')),
          h('div', { className: 'drc-actions' },
            h('button', {
              type: 'button', className: 'drc-btn drc-btn-primary',
              disabled: busy !== null || status.availability !== 'available', onClick: create,
            }, label),
            ticket !== null ? h('button', {
              type: 'button', className: 'drc-btn', disabled: busy !== null, onClick: cancel,
            }, busy === 'cancelling' ? t('cancelling') : t('cancel')) : null)),
        h('p', { className: 'drc-desc' }, t('qrDescription')),
        busy === 'creating' ? h(LoadingLine, { label: t('creating') }) : null,
        busy === 'cancelling' ? h(LoadingLine, { label: t('cancelling') }) : null,
        showTicket ? h(React.Fragment, null,
          h('div', { className: 'drc-qr-wrap' }, h(QrGraphic, { value: ticket.url, label: t('qrLabel') })),
          h('p', { className: 'drc-countdown', role: 'timer', 'aria-live': 'off' }, t('expires', { seconds: String(remaining) })),
          h(Caution, { title: t('qrWarningTitle'), text: t('qrWarning') }),
          http ? h('p', { className: 'drc-notice' }, t('httpWarning')) : null) : null,
        notice !== null ? h('p', { className: 'drc-notice', role: 'status' }, t(notice)) : null,
        error !== null ? h('p', { className: 'drc-error', role: 'alert' }, t(error)) : null)
    }

    function PairingCard({ t, rc }) {
      const [requests, setRequests] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(false)
      const [busyId, setBusyId] = useState(null)
      const [notice, setNotice] = useState(null)
      const [refreshKey, setRefreshKey] = useState(0)
      const noticeRef = useRef(null)

      useEffect(() => {
        let cancelled = false
        const controller = new AbortController()
        let timer
        const read = async () => {
          let delay = 2000
          try {
            const result = await rc.pairingRequests(controller.signal)
            if (cancelled) return
            if (result && result.ok) {
              const value = result.value
              setRequests(Array.isArray(value.requests) ? value.requests : [])
              delay = value.pollIntervalMs || 2000
              setError(false)
              setLoading(false)
            } else {
              setError(true)
              setLoading(false)
            }
          } catch {
            if (!cancelled) { setError(true); setLoading(false) }
          }
          if (!cancelled) timer = setTimeout(read, Math.max(500, delay))
        }
        read()
        return () => { cancelled = true; controller.abort(); clearTimeout(timer) }
      }, [rc, refreshKey])

      const reload = useCallback(() => { setLoading(true); setRefreshKey((value) => value + 1) }, [])

      useEffect(() => {
        if (notice !== null) noticeRef.current?.focus({ preventScroll: true })
      }, [notice])

      const decide = useCallback(async (id, decision) => {
        if (busyId !== null) return
        setBusyId(id)
        setNotice(null)
        let result = null
        try {
          const controller = new AbortController()
          result = await rc.decidePairing(id, decision, controller.signal)
        } catch {}
        setBusyId(null)
        if (result && result.ok && (result.value === 'approved' || result.value === 'denied' || result.value === 'unavailable')) {
          setRequests((current) => (current || []).filter((item) => item.id !== id))
          setNotice(result.value === 'approved' ? 'pairingApproved' : result.value === 'denied' ? 'pairingDenied' : 'pairingUnavailable')
          setRefreshKey((value) => value + 1)
        } else {
          setNotice('pairingDecisionFailed')
          setRefreshKey((value) => value + 1)
        }
      }, [busyId, rc])

      const hasRequests = Array.isArray(requests) && requests.length > 0
      return h('section', { className: 'drc-card', 'aria-label': t('pairingTitle') },
        h('div', { className: 'drc-card-head' }, h('h3', { className: 'drc-card-title' }, t('pairingTitle'))),
        h('p', { className: 'drc-desc' }, t('pairingDescription')),
        hasRequests ? h(Caution, { title: null, text: t('pairingPermission') }) : null,
        loading && requests === null ? h(LoadingLine, { label: t('pairingLoading') }) : null,
        error ? h('div', { className: 'drc-actions' },
          h('p', { className: 'drc-error', role: 'alert' }, t('pairingReadFailed')),
          h('button', { type: 'button', className: 'drc-btn', onClick: reload }, t('retry'))) : null,
        requests !== null && requests.length === 0 && !loading ? h('p', { className: 'drc-notice' }, t('pairingEmpty')) : null,
        Array.isArray(requests) ? requests.map((request) => h('div', { className: 'drc-request', key: request.id },
          h('div', { className: 'drc-request-details' },
            h('div', { className: 'drc-identity' },
              h('span', { className: 'drc-label' }, t('pairingCode')),
              h('code', { className: 'drc-code' }, formatPairingCode(request.code))),
            h('p', { className: 'drc-meta' }, `${t('pairingSourceIp')}: ${request.sourceIp || t('pairingUnknownIp')}`)),
          h('div', { className: 'drc-actions' },
            h('button', {
              type: 'button', className: 'drc-btn drc-btn-primary', disabled: busyId !== null,
              onClick: () => { void decide(request.id, 'allow') },
            }, t('pairingApprove')),
            h('button', {
              type: 'button', className: 'drc-btn', disabled: busyId !== null,
              onClick: () => { void decide(request.id, 'deny') },
            }, t('pairingDeny'))))) : null,
        notice !== null ? h('p', {
          className: `drc-notice${notice === 'pairingApproved' || notice === 'pairingDenied' ? ' drc-success' : ''}`,
          role: 'status', ref: noticeRef, tabIndex: -1,
        }, t(notice)) : null)
    }

    const PLATFORMS = new Map([
      ['macos', 'macOS'], ['ios', 'iOS'], ['android', 'Android'],
      ['windows', 'Windows'], ['linux', 'Linux'], ['chromeos', 'Chrome OS'],
    ])

    function deviceIdentity(device, t) {
      const platform = device.platform ? (PLATFORMS.get(device.platform) || device.platform) : null
      const kind = t(device.kind === 'phone' || device.kind === 'browser' || device.kind === 'desktop' ? `device${device.kind[0].toUpperCase()}${device.kind.slice(1)}` : 'deviceUnknown')
      if (device.model) return device.model
      if (device.browser && platform) return t('deviceBrowserOn', { browser: device.browser.name, platform })
      if (device.browser) return device.browser.name
      if (platform) return t('deviceKindOn', { kind, platform })
      return kind
    }

    function presenceOf(states) {
      if (!Array.isArray(states) || states.length === 0) return 'unknownPresence'
      const [admission] = states
      if (states.length === 1 && admission && admission.source === 'dsh/admission') {
        if (admission.status === 'pending') return 'pairing'
        if (admission.status === 'preparing') return 'waitingForConnection'
      }
      if (states.some((state) => state.source === 'dsh/gateway' && state.status === 'live')) return 'live'
      if (states.every((state) => state.source === 'dsh/gateway' && state.status === 'disconnected')) return 'disconnected'
      return 'unknownPresence'
    }

    function logoutOutcomeKey(result) {
      if (!result) return 'logoutUnknown'
      if (!result.ok) {
        if (result.error?.code === 'device-hub/current-device') return 'logoutCurrentDevice'
        if (result.error?.code === 'device-hub/device-required') return 'logoutDeviceRequired'
        return 'logoutUnknown'
      }
      const value = result.value
      if (value.status === 'completed') return 'logoutCompleted'
      if (value.status === 'rejected') {
        switch (value.reason) {
          case 'not-found': return 'logoutNotFound'
          case 'in-progress': return 'logoutInProgress'
          case 'no-known-issuer': return 'logoutNoKnownIssuer'
          case 'unsupported': return 'logoutUnsupported'
          case 'current-device': return 'logoutCurrentDevice'
          case 'device-required': return 'logoutDeviceRequired'
          default: return 'logoutUnknown'
        }
      }
      if (value.status === 'failed') {
        const some = Array.isArray(value.issuers) && value.issuers.some((issuer) => issuer.state === 'revoked' || issuer.state === 'partial')
        return some ? 'logoutPartial' : 'logoutFailed'
      }
      return 'logoutUnknown'
    }

    function DevicesCard({ t, deviceHub }) {
      const [list, setList] = useState(null)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(false)
      const [pendingId, setPendingId] = useState(null)
      const [confirmId, setConfirmId] = useState(null)
      const [notice, setNotice] = useState(null)
      const [refreshKey, setRefreshKey] = useState(0)

      useEffect(() => {
        let cancelled = false
        const controller = new AbortController()
        let timer
        let delay = 2000
        const read = async () => {
          try {
            const result = await deviceHub.list(controller.signal)
            if (cancelled) return
            if (result && result.ok) {
              setList(result.value)
              delay = result.value.pollIntervalMs || 2000
              setError(false)
              setLoading(false)
            } else {
              setError(true)
              setLoading(false)
            }
          } catch {
            if (!cancelled) { setError(true); setLoading(false) }
          }
          if (!cancelled) timer = setTimeout(read, Math.max(500, delay))
        }
        read()
        return () => { cancelled = true; controller.abort(); clearTimeout(timer) }
      }, [deviceHub, refreshKey])

      const reload = useCallback(() => { setLoading(true); setRefreshKey((value) => value + 1) }, [])

      const logout = useCallback(async (device) => {
        if (pendingId !== null) return
        setConfirmId(null)
        setPendingId(device.id)
        setNotice(null)
        let result = null
        try {
          const controller = new AbortController()
          result = await deviceHub.requestLogout(device.id, controller.signal)
        } catch {}
        setPendingId(null)
        const key = logoutOutcomeKey(result)
        setNotice({ key, name: deviceIdentity(device, t) })
        setRefreshKey((value) => value + 1)
      }, [deviceHub, pendingId, t])

      const currentId = list?.currentDeviceId ?? null
      const devices = useMemo(() => {
        if (!list || !Array.isArray(list.devices)) return []
        return list.devices.slice().sort((a, b) =>
          Number(b.id === currentId) - Number(a.id === currentId)
          || (b.lastLoginAt ?? -Infinity) - (a.lastLoginAt ?? -Infinity))
      }, [list, currentId])

      return h('section', { className: 'drc-card', 'aria-label': t('devicesTitle') },
        h('div', { className: 'drc-card-head' },
          h('h3', { className: 'drc-card-title' }, t('devicesTitle')),
          error ? h('button', { type: 'button', className: 'drc-btn', onClick: reload }, t('retry')) : null),
        h('p', { className: 'drc-desc' }, t('devicesDescription')),
        list !== null && currentId === null && devices.length > 0 ? h('p', { className: 'drc-notice' }, t('devicesReadOnlyNote')) : null,
        loading && list === null ? h(LoadingLine, { label: t('devicesLoading') }) : null,
        error ? h('p', { className: 'drc-error', role: 'alert' }, t('devicesReadFailed')) : null,
        list !== null && devices.length === 0 && !loading ? h('p', { className: 'drc-notice' }, t('devicesEmpty')) : null,
        devices.length > 0 ? h('ul', { className: 'drc-device-list', 'aria-label': t('devicesTitle') },
          devices.map((device) => {
            const name = deviceIdentity(device, t)
            const presence = presenceOf(device.states)
            const presenceKey = presence === 'live' ? 'deviceOnline'
              : presence === 'disconnected' ? 'deviceOffline'
                : presence === 'pairing' ? 'devicePairing'
                  : presence === 'waitingForConnection' ? 'deviceWaiting' : 'deviceUnknownPresence'
            const current = device.id === currentId
            const canLogout = currentId !== null && !current && presence !== 'pairing'
            const pending = pendingId === device.id
            const login = typeof device.lastLoginAt === 'number' && Number.isFinite(device.lastLoginAt)
              ? new Date(device.lastLoginAt) : null
            return h('li', { className: 'drc-device', key: device.id },
              h('div', { className: 'drc-device-main' },
                h('div', { className: 'drc-device-line' },
                  h('span', { className: 'drc-device-name' }, name),
                  h('span', { className: `drc-pill${presence === 'live' ? ' drc-pill-online' : presence === 'pairing' || presence === 'waitingForConnection' ? ' drc-pill-pairing' : ''}` }, t(presenceKey)),
                  current ? h('span', { className: 'drc-pill' }, t('deviceCurrent')) : null),
                login ? h('span', { className: 'drc-meta' }, `${t('deviceRecent')}: ${login.toLocaleString()}`) : null),
              canLogout ? h('button', {
                type: 'button', className: 'drc-btn', disabled: pendingId !== null,
                'aria-label': `${t('deviceLogout')}: ${name}`, 'aria-busy': pending || undefined,
                onClick: () => setConfirmId(device.id),
              }, pending ? t('deviceSigningOut') : t('deviceLogout')) : null,
              confirmId === device.id && canLogout ? h('div', { className: 'drc-confirm', role: 'group', 'aria-label': t('deviceLogoutConfirm', { name }) },
                h('p', { className: 'drc-caution-title' }, t('deviceLogoutConfirm', { name })),
                h('p', { className: 'drc-desc' }, t('deviceLogoutImpact')),
                h('div', { className: 'drc-actions' },
                  h('button', { type: 'button', className: 'drc-btn', onClick: () => setConfirmId(null) }, t('deviceCancel')),
                  h('button', { type: 'button', className: 'drc-btn drc-btn-danger', disabled: pendingId !== null, onClick: () => { void logout(device) } }, t('deviceConfirmAction')))) : null)
          })) : null,
        notice !== null ? h('p', {
          className: `drc-notice${notice.key === 'logoutCompleted' ? ' drc-success' : ''}`,
          role: 'status',
        }, t(notice.key, { name: notice.name })) : null)
    }

    function RemoteConnectionPanel({ t, rc, remote }) {
      const [status, setStatus] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState(false)
      const [gateway, setGateway] = useState(null)
      const [reloadKey, setReloadKey] = useState(0)

      useEffect(() => {
        let cancelled = false
        setLoading(true)
        setLoadError(false)
        setStatus(null)
        Promise.resolve().then(() => rc.status(null)).then((result) => {
          if (cancelled) return
          if (result && result.ok) setStatus(result.value)
          else setLoadError(true)
        }).catch(() => { if (!cancelled) setLoadError(true) }).finally(() => { if (!cancelled) setLoading(false) })

        Promise.resolve().then(() =>
          fetch(new URL('__desktop_remote_connection__/status', document.baseURI), {
            credentials: 'same-origin', cache: 'no-store', redirect: 'error',
          }).then((response) => (response.ok ? response.json() : null))
        ).then((value) => { if (!cancelled) setGateway(value) }).catch(() => { if (!cancelled) setGateway(null) })

        return () => { cancelled = true }
      }, [rc, reloadKey])

      const retry = useCallback(() => setReloadKey((value) => value + 1), [])
      const available = status?.availability === 'available'
      const deviceHub = remote.deviceHub

      return h('div', { className: 'drc-panel' },
        h('style', null, CSS),
        h('div', { className: 'drc-header' },
          h('h2', { className: 'drc-title' }, t('title')),
          h('p', { className: 'drc-intro' }, t('intro'))),

        gateway !== null && !gateway.active ? h('div', { className: 'drc-card', role: 'alert' },
          h('h3', { className: 'drc-card-title' }, t('gatewayTitle')),
          h('p', { className: 'drc-error' }, gatewayText(t, gateway.error?.code)),
          h('p', { className: 'drc-desc' }, t('gatewayReloadHint')),
          h('div', { className: 'drc-actions' },
            h('button', { type: 'button', className: 'drc-btn', onClick: retry }, t('refreshStatus')))) : null,

        gateway !== null && gateway.active && gateway.explicitNonPrivate ? h(Caution, {
          title: t('exposureTitle'), text: t('exposureWarning'),
        }) : null,

        loading && status === null ? h('div', { className: 'drc-card' }, h(LoadingLine, { label: t('loading') })) : null,

        loadError ? h('div', { className: 'drc-card', role: 'alert' },
          h('p', { className: 'drc-error' }, t('loadFailed')),
          h('div', { className: 'drc-actions' },
            h('button', { type: 'button', className: 'drc-btn', onClick: retry }, t('retry')))) : null,

        status !== null && !available ? h(Caution, {
          title: null,
          text: t(status.availability === 'untrusted-host' ? 'untrusted-host' : 'unreachable-host'),
        }) : null,

        status !== null && available ? h(AddressCard, { t, rc, status }) : null,
        status !== null && available ? h(QrCard, { t, rc, status }) : null,
        h(PairingCard, { t, rc }),
        deviceHub ? h(DevicesCard, { t, deviceHub }) : null,
        h('p', { className: 'drc-footer' }, t('footer')))
    }

    class PanelErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error, info) {
        console.error('desktop-remote-connection: panel render failed', error, info)
      }
      render() {
        if (this.state.error === null) return this.props.children
        return h('div', { className: 'drc-panel' },
          h('style', null, CSS),
          h('div', { className: 'drc-card', role: 'alert' },
            h('p', { className: 'drc-error' }, this.props.message)))
      }
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.deviceHub'],
      apply(ctx) {
        if (!('dshDesktop' in globalThis)) return
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'desktop-remote-connection: dictionaries')
        const t = ctx.locale.bind(NS)
        ctx.inject(['remote.remoteConnection'], (scope) => {
          const rc = scope.remote.remoteConnection
          const remote = scope.remote
          scope.slots.inject('settings.section', () => scope.slots.register({
            name: 'settings.section',
            id: 'desktop-remote-connection',
            order: 25,
            label: () => t('title'),
            locale: NS,
          }, function DesktopRemoteConnectionPanel(props) {
            const translate = props.t || t
            return h(PanelErrorBoundary, { message: translate('renderFailed') },
              h(RemoteConnectionPanel, { ...props, t: translate, rc, remote }))
          }))
        })
      },
    }
  },
})
