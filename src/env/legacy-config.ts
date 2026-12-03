import { UserError } from '../shared/errors.ts'

/** Refuse stale configuration before defaults can weaken an existing policy. */
export function rejectLegacyConfig(env: NodeJS.ProcessEnv): void {
  const legacyNames = Object.keys(env)
    .filter(name => (name.startsWith('DS_AGENT_') || name.startsWith('LOFIBOT_')) && env[name])
    .sort()
  if (legacyNames.length === 0) return

  const replacements = legacyNames.map(name => `${name} → LKLBOT_${name.replace(/^(?:DS_AGENT_|LOFIBOT_)/, '')}`)
  throw new UserError(`Rename and unset old environment variables before starting lklBot: ${replacements.join(', ')}`)
}
