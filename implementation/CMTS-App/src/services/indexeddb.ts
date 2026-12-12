import { emptyRecords } from './storage'
import type { Records, Storage } from './storage'

export function openBrowserStore(name = 'cmts-demo', factory = indexedDB) {
  const opened = new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open(name, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('workspace')
    request.onerror = () => reject(new Error('CMTS could not open browser storage. Check that this site can store data.'))
    request.onblocked = () => reject(new Error('Close other CMTS tabs and reload to open browser storage.'))
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })

  async function transaction<T>(mode: IDBTransactionMode, key: string, update: (value: unknown, store: IDBObjectStore) => T) {
    const db = await opened
    return new Promise<T>((resolve, reject) => {
      let result: T
      let failure: unknown
      const tx = db.transaction('workspace', mode)
      const store = tx.objectStore('workspace')
      const request = store.get(key)
      request.onsuccess = () => {
        try { result = update(request.result, store) }
        catch (error) { failure = error; tx.abort() }
      }
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(failure ?? new Error('CMTS could not access browser storage. Check available space and site permissions.'))
    })
  }

  const store: Storage = {
    read: () => transaction('readonly', 'records', (value) => value as Records ?? emptyRecords()),
    change: (update) => transaction('readwrite', 'records', (value, table) => {
      const records = value as Records ?? emptyRecords()
      const result = update(records)
      table.put(records, 'records')
      return result
    }),
  }
  return {
    store,
    token: () => transaction('readonly', 'token', (value) => value as string | undefined),
    setToken: (token?: string) => transaction('readwrite', 'token', (_, table) => {
      if (token) table.put(token, 'token')
      else table.delete('token')
    }),
    close: async () => (await opened).close(),
  }
}
