import { resolve } from 'node:path'
import { createApp } from './app'
import { openSqlite } from './sqlite'
import { seedRecords } from '../src/services/auth'

const file = process.env.CMTS_DB_PATH ?? resolve('data/cmts.sqlite')
const { store, close } = openSqlite(file)
if (process.argv.includes('--seed') || process.argv.includes('--migrate')) {
  try {
    if (process.argv.includes('--seed')) await seedRecords(store)
    console.log(`SQLite ready at ${file}`)
  } finally { close() }
} else {
  const production = process.argv.includes('--production')
  const port = Number(process.env.CMTS_API_PORT ?? 8787)
  const app = createApp(store, {
    staticDir: production ? 'dist-local' : undefined,
    secureCookie: process.env.CMTS_SECURE_COOKIE === 'true',
  })
  const server = app.listen(port, '127.0.0.1', () => console.log(`CMTS Local Mode listening on http://127.0.0.1:${port}`))
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => server.close(close))
}
