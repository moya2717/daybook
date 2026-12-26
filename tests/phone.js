// A stand-in phone for the tests: just enough IndexedDB to load, save, fill up and drop its connection.
const later = fn => setTimeout(fn, 1)

export function newPhone() {
  const disk = new Map(), phone = { disk, full: false, drop: false, writes: 0 }
  const answer = value => { const r = {}; later(() => { r.result = value(); r.onsuccess?.() }); return r }
  const database = () => {
    let gone = false
    return {
      createObjectStore() {},
      transaction() {
        if (phone.drop) { phone.drop = false; gone = true }
        if (gone) throw new Error('Connection lost')
        const work = [], tx = { objectStore: () => ({ put: d => work.push(() => disk.set(d.date, structuredClone(d))), delete: k => work.push(() => disk.delete(k)), getAll: () => answer(() => [...disk.values()].map(d => structuredClone(d))) }) }
        later(() => { if (phone.full) { tx.error = new Error('QuotaExceededError'); return tx.onabort?.() } if (work.length) phone.writes++; work.forEach(w => w()); tx.oncomplete?.() })
        return tx
      },
    }
  }
  globalThis.indexedDB = { open: () => answer(database) }
  return phone
}
