import { execFileSync } from 'node:child_process'

const base = process.env.LKLBOT_FORMAT_BASE || 'HEAD'
if (base !== 'HEAD') execFileSync('git', ['diff', '--check', base, 'HEAD'], { stdio: 'inherit' })
execFileSync('git', ['diff', '--check', 'HEAD'], { stdio: 'inherit' })
