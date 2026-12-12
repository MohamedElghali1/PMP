import { spawn } from 'node:child_process'
import process from 'node:process'
import { parseEnv } from 'node:util'
import { existsSync, readFileSync } from 'node:fs'

const { env, execPath, argv } = process
const variables = existsSync('.env') ? { ...parseEnv(readFileSync('.env', 'utf8')), ...env } : env
const children = [
  spawn(execPath, ['--import', 'tsx', 'server/main.ts'], { stdio: 'inherit', env: variables, windowsHide: true }),
  spawn(execPath, ['node_modules/vite/bin/vite.js', '--mode', 'localapp', '--host', '127.0.0.1', ...argv.slice(2)], { stdio: 'inherit', env: variables, windowsHide: true }),
]
function stop(code) {
  for (const child of children) child.kill()
  process.exit(code)
}
for (const child of children) {
  child.on('exit', (code) => stop(code ?? 1))
  child.on('error', (error) => { console.error(error); stop(1) })
}
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
