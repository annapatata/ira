// Vitest on Windows breaks ("reading 'config'") when the drive letter in cwd is lowercase
// (e.g. VS Code opened at d:\ira), because modules get loaded twice. Normalize it.
import { spawnSync } from 'node:child_process'

const cwd = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase())
const result = spawnSync('npx', ['vitest', ...process.argv.slice(2)], { cwd, stdio: 'inherit', shell: true })
process.exit(result.status ?? 1)
