import { describe, expect, it } from 'vitest'
import { rejectLegacyConfig } from '../src/env/legacy-config.ts'

describe('fork configuration migration', () => {
  it('rejects old configuration rather than silently losing permissions or credentials', () => {
    expect(() => rejectLegacyConfig({ LOFIBOT_API_KEY: 'private-key', LOFIBOT_HOME: '/old-home' }))
      .toThrow('LOFIBOT_API_KEY → LKLBOT_API_KEY')
    try {
      rejectLegacyConfig({ LOFIBOT_API_KEY: 'private-key' })
    } catch (error) {
      expect(String(error)).not.toContain('private-key')
    }
  })

  it('accepts new configuration and empty old variables', () => {
    expect(() => rejectLegacyConfig({ LKLBOT_API_KEY: 'key', LOFIBOT_API_KEY: '' })).not.toThrow()
  })

  it('still rejects the original DS_AGENT configuration prefix', () => {
    expect(() => rejectLegacyConfig({ DS_AGENT_HOME: '/old-home' })).toThrow('DS_AGENT_HOME → LKLBOT_HOME')
  })
})
