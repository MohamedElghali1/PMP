import { z } from 'zod'
import { email, required } from '../domain/validation'
import { createSeed, demoIds } from './seed'
import { emptyRecords, newId, ServiceError } from './storage'
import type { Data } from '../domain/model'
import type { Credential, Records, Storage } from './storage'

export const demoPassword = 'Northstar-Demo-2027!'
const sessionTime = 8 * 60 * 60 * 1000
const encoder = new TextEncoder()
const hex = (bytes: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
export const passwordInput = z.string().min(12, 'Use at least 12 characters for the password.').max(128)
export const loginInput = z.object({ email: email.max(254), password: z.string().min(1).max(128) })
export const registerInput = loginInput.extend({
  password: passwordInput, name: required.max(100), company: required.max(100),
})
export type LoginInput = z.input<typeof loginInput>
export type RegisterInput = z.input<typeof registerInput>

async function derive(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 600_000 }, key, 256))
}

export async function passwordDigest(password: string) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  return { salt, hash: await derive(passwordInput.parse(password), salt) }
}

async function equalsPassword(password: string, credential?: Credential) {
  const candidate = await derive(password, credential?.salt ?? '00000000000000000000000000000000')
  const expected = credential?.hash ?? '0'.repeat(64)
  let difference = 0
  for (let i = 0; i < 64; i++) difference |= candidate.charCodeAt(i) ^ expected.charCodeAt(i)
  return Boolean(credential) && difference === 0
}

export const hashSession = async (token: string) => hex(await crypto.subtle.digest('SHA-256', encoder.encode(token)))
async function issue() {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)))
  return { token, key: await hashSession(token), age: sessionTime }
}

function remember(records: Records, key: string, userId: string, replace?: string) {
  const now = Date.now()
  records.sessions = records.sessions.filter((item) => item.expires > now && item.id !== replace)
  records.sessions.push({ id: key, userId, expires: now + sessionTime })
}

export async function seedRecords(store: Storage, reset = false) {
  if (!reset && (await store.read()).seeded) return
  const data = createSeed()
  const credentials = await Promise.all(data.users.map(async (user) => ({ id: user.id, ...await passwordDigest(demoPassword) })))
  await store.change((records) => {
    if (!reset && records.seeded) return
    if (reset) Object.assign(records, emptyRecords())
    const emails = new Set(records.users.map((user) => user.email.toLowerCase()))
    if (data.users.some((user) => emails.has(user.email.toLowerCase()))) {
      throw new ServiceError('The fictional workspace cannot be added because a sample email is already in use.', 409)
    }
    for (const key of Object.keys(data) as (keyof Data)[]) Object.assign(records, { [key]: [...records[key], ...data[key]] })
    records.credentials.push(...credentials)
    records.seeded = true
  })
}

export function createAuth(store: Storage) {
  return {
    async listAccounts() {
      const records = await store.read()
      return demoIds.flatMap((id) => {
        const user = records.users.find((item) => item.id === id)
        return user ? [{ id, name: user.name, position: user.position, role: user.role, email: user.email }] : []
      })
    },
    async register(input: RegisterInput) {
      const fields = registerInput.parse(input)
      const address = fields.email.toLowerCase()
      const digest = await passwordDigest(fields.password)
      return store.change((records) => {
        if (records.users.some((user) => user.email.toLowerCase() === address)) throw new ServiceError('This email is already used.', 409)
        const companyId = newId('CO')
        const userId = newId('U')
        records.companies.push({ id: companyId, name: fields.company, location: '', description: '' })
        records.users.push({
          id: userId, email: address, name: fields.name, role: 'administrator', position: 'Company Administrator',
          companyIds: [companyId], projectIds: [], memberships: [], grants: [],
        })
        records.credentials.push({ id: userId, ...digest })
        return userId
      })
    },
    async signIn(input: LoginInput, previous?: string) {
      const fields = loginInput.parse(input)
      const records = await store.read()
      const user = records.users.find((account) => account.email.toLowerCase() === fields.email.toLowerCase())
      const credential = records.credentials.find((item) => item.id === user?.id)
      if (!await equalsPassword(fields.password, credential) || !user) throw new ServiceError('Email or password is incorrect.', 401)
      const session = await issue()
      const replace = previous ? await hashSession(previous) : undefined
      await store.change((next) => {
        const current = next.credentials.find((item) => item.id === user.id)
        if (current?.hash !== credential?.hash || next.users.find((item) => item.id === user.id)?.email !== user.email) {
          throw new ServiceError('Account details changed. Sign in again.', 401)
        }
        remember(next, session.key, user.id, replace)
      })
      return { token: session.token, age: session.age, userId: user.id }
    },
    async session(token?: string) {
      if (!token || !/^[\da-f]{64}$/.test(token)) return null
      const key = await hashSession(token)
      const records = await store.read()
      return records.sessions.find((item) => item.id === key && item.expires > Date.now())?.userId ?? null
    },
    async signOut(token?: string) {
      if (!token) return
      const key = await hashSession(token)
      await store.change((records) => { records.sessions = records.sessions.filter((item) => item.id !== key) })
    },
  }
}
