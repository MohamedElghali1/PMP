import type { Data } from '../domain/model'

export interface Credential { id: string; salt: string; hash: string }
export interface SessionRecord { id: string; userId: string; expires: number }
export interface Records extends Data {
  credentials: Credential[]
  sessions: SessionRecord[]
  seeded: boolean
}
export interface Storage {
  read(): Promise<Records>
  change<T>(update: (records: Records) => T): Promise<T>
}

export function emptyRecords(): Records {
  return {
    companies: [], departments: [], projects: [], users: [], meetings: [], proposals: [], tasks: [],
    materials: [], workers: [], assignments: [], budget: [], reports: [], credentials: [], sessions: [], seeded: false,
  }
}

export class ServiceError extends Error {
  constructor(message: string, readonly status = 400) { super(message) }
}

export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`
