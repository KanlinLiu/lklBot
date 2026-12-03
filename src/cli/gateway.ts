import { isLoopbackHostname } from '../shared/network.ts'
import { option as flag } from './args.ts'
import fs from 'node:fs'
import path from 'node:path'
import { gatewayFromSources } from '../gateway/config-file.ts'
import { startGatewayServer } from '../gateway/server.ts'
import { gatewayTokenPath, loadOrCreateGatewayToken } from '../gateway/token.ts'


export function isLoopbackHost(host: string): boolean {
  return isLoopbackHostname(host.trim())
}

/**
 * Non-loopback binds expose the unauthenticated `/health` and dashboard to the
 * network, so the CLI must say so instead of silently widening exposure.
 */
export function gatewayHostWarning(host: string): string | undefined {
  if (isLoopbackHost(host)) return undefined
  return `WARNING: gateway --host ${host} is not a loopback address. `
    + '/health and the dashboard are unauthenticated in this mode, so anyone who can reach '
    + 'this port can read provider status and metrics. Bind 127.0.0.1 unless the network is trusted.'
}

/**
 * `lklbot gateway` — start a local OpenAI-compatible gateway.
 *
 * Providers come from `LKLBOT_GATEWAY_PROVIDERS` (JSON array) or the single
 * BYOM provider in `LKLBOT_API_BASE` + `LKLBOT_API_KEY`. The local bearer
 * token is generated and persisted (mode 0600) so lklbot can auto-read it.
 */
export async function runGatewayCommand(home: string): Promise<void> {
  const port = Number(flag('port') ?? process.env.LKLBOT_GATEWAY_PORT ?? 4319)
  if (!Number.isFinite(port) || port < 0 || port > 65535) throw new Error(`invalid gateway port: ${port}`)
  const host = flag('host') ?? process.env.LKLBOT_GATEWAY_HOST ?? '127.0.0.1'
  const hostWarning = gatewayHostWarning(host)
  if (hostWarning) console.warn(hostWarning)
  const explicitToken = (flag('token') ?? process.env.LKLBOT_GATEWAY_TOKEN)?.trim()
  const token = loadOrCreateGatewayToken(home, explicitToken)
  const { providers, aliases, defaultModel: fileDefault, masking: fileMasking, source } = gatewayFromSources(home)
  if (providers.length === 0) {
    throw new Error(
      'no providers configured: run `pnpm lklbot setup` to write gateway.config.json, '
      + 'or set LKLBOT_GATEWAY_PROVIDERS / LKLBOT_API_BASE + LKLBOT_API_KEY',
    )
  }
  const defaultModel = process.env.LKLBOT_GATEWAY_MODEL?.trim()
    || process.env.LKLBOT_API_MODEL?.trim()
    || fileDefault
    || providers[0]?.models?.[0]

  const masking = fileMasking === true || process.env.LKLBOT_GATEWAY_MASKING === '1'
  const handle = await startGatewayServer({
    host,
    port,
    token,
    providers,
    home,
    masking,
    ...(defaultModel ? { defaultModel } : {}),
    ...(Object.keys(aliases).length ? { aliases } : {}),
  })
  fs.mkdirSync(home, { recursive: true })
  const info = {
    url: handle.url,
    tokenPath: explicitToken ? null : gatewayTokenPath(home),
    providers: providers.map(provider => provider.id),
    defaultModel: defaultModel ?? null,
    aliases: Object.keys(aliases),
  }
  fs.writeFileSync(path.join(home, 'gateway.json'), `${JSON.stringify(info, null, 2)}\n`)

  console.log(`lklbot gateway listening on ${handle.url}`)
  console.log(explicitToken
    ? '  token:     supplied via --token / LKLBOT_GATEWAY_TOKEN (never printed)'
    : `  token:     ${gatewayTokenPath(home)} (mode 0600; never printed)`)
  console.log(`  info:      ${path.join(home, 'gateway.json')}`)
  console.log(`  providers: ${providers.map(provider => provider.id).join(', ')}${defaultModel ? `  defaultModel=${defaultModel}` : ''}  (source=${source})`)
  if (Object.keys(aliases).length) console.log(`  aliases:   ${Object.keys(aliases).join(', ')}`)
  console.log(`  plugins:   ${handle.plugins.join(', ')}${masking ? '  (masking on)' : ''}`)
  console.log(`  point lklbot at it:  export LKLBOT_GATEWAY_URL=${handle.url}`)

  const shutdown = (): void => {
    void handle.close().finally(() => process.exit(0))
  }
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
  await new Promise<void>(() => {
    // Stay alive until a signal arrives.
  })
}
