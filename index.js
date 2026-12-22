/**
 * Desktop Remote Connection — Host half.
 *
 * DSH Desktop starts its built-in Web server on 127.0.0.1 with an ephemeral
 * port, so the built-in browser pairing / QR login feature is active on the
 * Host but cannot be reached from another device. This plugin keeps that
 * built-in listener loopback-only and adds a narrow LAN TCP forwarder to it.
 * It temporarily tells the built-in Remote Connection service to advertise
 * that LAN origin and adds only that origin to the Connection trust fence.
 * All authentication, pairing approvals, device management and cookies stay
 * owned by the built-in DSH packages.
 */
import net from 'node:net'
import os from 'node:os'

export const name = 'desktop-remote-connection'
export const inject = ['webServer', 'webApp', 'connection']

const DEFAULT_PORT = 43721
const STATUS_PATH = '/__desktop_remote_connection__/status'
const LOG_PREFIX = 'desktop-remote-connection:'

function isLoopback(address) {
  return address === '::1' || /^127\./.test(address) || address === 'localhost'
}

function isPrivateIPv4(address) {
  return /^10\./.test(address)
    || /^192\.168\./.test(address)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(address)
    || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(address)
}

function isPrivateIPv6(address) {
  const lower = address.toLowerCase()
  return /^(fc|fd)[0-9a-f]{0,2}:/.test(lower) || /^fe[89ab][0-9a-f]?:/.test(lower)
}

function isPrivateAddress(address) {
  const family = net.isIP(address)
  return family === 4 ? isPrivateIPv4(address) : family === 6 ? isPrivateIPv6(address) : false
}

function isVirtualInterface(name) {
  return /vethernet|wsl|docker|vmware|virtualbox|hyper-v|tailscale|zerotier|loopback|vpn|tun\d*|tap\d*/i.test(name)
}

/**
 * Pick the most likely LAN-facing IPv4 address. Only private / shared-space
 * addresses qualify, and virtual adapters rank behind real ones. A machine
 * with only a public address must set `host` explicitly (with a warning).
 */
function selectLanIPv4() {
  const candidates = []
  for (const [name, addresses] of Object.entries(os.networkInterfaces())) {
    for (const item of addresses ?? []) {
      if (item.internal) continue
      if (item.family !== 'IPv4' && item.family !== 4) continue
      if (!net.isIPv4(item.address)) continue
      if (item.address.startsWith('169.254.')) continue
      if (!isPrivateIPv4(item.address)) continue
      const virtual = isVirtualInterface(name)
      const score = virtual ? 1 : 0
      candidates.push({ address: item.address, score })
    }
  }
  candidates.sort((a, b) => a.score - b.score)
  return candidates[0]?.address ?? null
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ host?: string, port?: number }} [config]
 */
export async function apply(ctx, config = {}) {
  const profile = ctx.get('profileContext')?.name
  if (profile !== undefined && profile !== 'desktop') return

  const logger = ctx.logger ?? console
  const state = {
    active: false,
    url: null,
    host: null,
    port: null,
    upstream: null,
    explicitNonPrivate: false,
    error: null,
  }

  let server
  let disposed = false
  let originalAdvertised
  let advertised
  let trustedList
  let trustedEntry
  let unregisterStatus = () => {}
  const sockets = new Set()

  const fail = (code, message) => {
    state.active = false
    state.error = { code, message }
    logger.warn?.(`${LOG_PREFIX} ${message}`)
  }

  const cleanup = () => {
    disposed = true
    state.active = false
    try { unregisterStatus() } catch {}
    unregisterStatus = () => {}
    if (server !== undefined) {
      try { server.close() } catch {}
      for (const socket of sockets) socket.destroy()
      sockets.clear()
      server = undefined
    }
    if (trustedEntry !== undefined && Array.isArray(trustedList)) {
      const index = trustedList.indexOf(trustedEntry)
      if (index >= 0) trustedList.splice(index, 1)
      trustedEntry = undefined
    }
    if (advertised !== undefined && ctx.webApp.getAdvertisedUrl === advertised && originalAdvertised !== undefined) {
      ctx.webApp.getAdvertisedUrl = originalAdvertised
    }
  }

  ctx.effect(() => cleanup, 'desktop-remote-connection: gateway')

  try {
    unregisterStatus = ctx.webServer.register({
      kind: 'exact',
      path: STATUS_PATH,
      auth: 'required',
      resource: async () => new Response(JSON.stringify(state), {
        status: 200,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      }),
    })
  } catch (error) {
    logger.warn?.(`${LOG_PREFIX} status route unavailable: ${errorMessage(error)}`)
  }

  const port = config.port === undefined ? DEFAULT_PORT : Number(config.port)
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    fail('invalid-config', 'port must be an integer between 0 and 65535')
    return
  }

  const requestedHost = config.host === undefined ? 'auto' : String(config.host).trim()
  let bindHost
  if (requestedHost === 'auto') {
    bindHost = selectLanIPv4()
    if (bindHost === null) {
      fail('no-lan-address', 'no private LAN IPv4 address was found; set config.host explicitly to a reachable local network address')
      return
    }
  } else {
    if (requestedHost === '' || requestedHost === '0.0.0.0' || requestedHost === '::' || net.isIP(requestedHost) === 0) {
      fail('invalid-config', 'host must be "auto" or a concrete IPv4/IPv6 address of a local network interface')
      return
    }
    if (isLoopback(requestedHost)) {
      fail('invalid-config', 'host must be reachable from another device; loopback is not a remote address')
      return
    }
    bindHost = requestedHost
  }

  const explicitNonPrivate = !isPrivateAddress(bindHost)
  if (explicitNonPrivate) {
    logger.warn?.(`${LOG_PREFIX} explicitly configured host ${bindHost} is not a private LAN address; the gateway is exposed beyond the local network. Restrict it with a firewall or VPN.`)
  }

  // Raw TCP forwarding keeps HTTP streaming and WebSocket upgrades intact.
  // The upstream is always resolved from the live built-in Web server origin,
  // which stays on loopback and is never rebound by this plugin.
  server = net.createServer((client) => {
    if (disposed) { client.destroy(); return }
    let upstream
    try {
      const origin = new URL(ctx.webServer.getOrigin())
      const upstreamHost = origin.hostname.replace(/^\[|\]$/g, '')
      const upstreamPort = Number(origin.port)
      upstream = net.connect({ host: upstreamHost, port: upstreamPort })
    } catch (error) {
      client.destroy()
      logger.warn?.(`${LOG_PREFIX} upstream connection failed: ${errorMessage(error)}`)
      return
    }
    sockets.add(client)
    sockets.add(upstream)
    client.setNoDelay?.(true)
    upstream.setNoDelay?.(true)
    const destroyBoth = () => { client.destroy(); upstream.destroy() }
    client.on('error', destroyBoth)
    upstream.on('error', destroyBoth)
    client.on('close', () => { sockets.delete(client); upstream.destroy() })
    upstream.on('close', () => { sockets.delete(upstream); client.destroy() })
    client.pipe(upstream)
    upstream.pipe(client)
  })

  try {
    await new Promise((resolve, reject) => {
      const onError = (error) => { server.off('listening', onListening); reject(error) }
      const onListening = () => { server.off('error', onError); resolve() }
      server.once('error', onError)
      server.once('listening', onListening)
      server.listen(port, bindHost)
    })
  } catch (error) {
    const code = error?.code === 'EADDRINUSE' ? 'port-in-use' : 'listen-failed'
    fail(code, `could not listen on ${bindHost}:${port}: ${errorMessage(error)}`)
    return
  }

  if (disposed) return

  server.on('error', (error) => {
    if (disposed) return
    fail('server-error', `gateway error: ${errorMessage(error)}`)
  })

  const address = server.address()
  const actualPort = typeof address === 'object' && address !== null ? address.port : port
  const formattedHost = net.isIP(bindHost) === 6 ? `[${bindHost}]` : bindHost
  const authority = `${formattedHost}:${actualPort}`
  const url = `http://${authority}/`

  try {
    originalAdvertised = ctx.webApp.getAdvertisedUrl
    if (typeof originalAdvertised !== 'function') throw new Error('webApp.getAdvertisedUrl is unavailable')
    const advertisedUrl = url
    advertised = () => advertisedUrl
    ctx.webApp.getAdvertisedUrl = advertised

    trustedList = ctx.connection.trustedHosts
    if (!Array.isArray(trustedList)) {
      trustedList = []
      ctx.connection.trustedHosts = trustedList
    }
    if (!trustedList.includes(authority)) {
      trustedList.push(authority)
      trustedEntry = authority
    }

    state.active = true
    state.url = url
    state.host = bindHost
    state.port = actualPort
    state.upstream = ctx.webServer.getOrigin()
    state.explicitNonPrivate = explicitNonPrivate
    state.error = null
    logger.info?.(`${LOG_PREFIX} LAN gateway listening at ${url} -> ${state.upstream}`)
  } catch (error) {
    fail('setup-failed', `could not advertise the LAN gateway: ${errorMessage(error)}`)
    cleanup()
  }
}
