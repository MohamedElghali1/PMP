import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { argv, env, execPath } from 'node:process'

const directory = mkdtempSync(join(tmpdir(), 'cmts-browser-'))
try {
  const mode = argv[2] ?? 'demo'
  const run = spawnSync(execPath, ['node_modules/@playwright/test/cli.js', 'test', ...argv.slice(3)], {
    stdio: 'inherit', windowsHide: true,
    env: { ...env, CMTS_E2E_MODE: mode, CMTS_DB_PATH: join(directory, 'browser.sqlite'), CMTS_API_PORT: env.CMTS_E2E_PORT ?? '5179' },
  })
  if (run.error) throw run.error
  process.exitCode = run.status ?? 1
} finally {
  rmSync(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
}
