import { resolveLiveApi } from '../src/harness/providers.ts'

if (!resolveLiveApi()) {
  throw new Error('Set LKLBOT_API_BASE, LKLBOT_API_KEY and LKLBOT_API_MODEL, or configure a provider preset before running live tests.')
}
