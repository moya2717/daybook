// A stand-in phone for the tests: just enough IndexedDB to load, save, fill up, drop its connection and move up a version.
const later = fn => setTimeout(fn, 1)

export function newPhone(disk = {}) {
  const phone = { disk, full: false, drop: false, writes: 0, version: disk.days ? 1 : 0 }
  const answer = value => { const r = {}; later(() => { r.result = value(); r.onsuccess?.({ target: r }) }); return r }
  const database = () => {
    let gone = false
    return {
      createObjectStore(name) { if (disk[name]) throw new Error('Already there'); disk[name] = new Map() },
      close() {},
      transaction(name) {
        if (phone.drop) { phone.drop = false; gone = true }
        if (gone) throw new Error('Connection lost')
        const work = [], shelf = disk[name], key = name === 'days' ? 'date' : 'id'
        const tx = { objectStore: () => ({
          put: d => work.push(() => shelf.set(d[key], name === 'days' ? structuredClone(d) : d)), delete: k => work.push(() => shelf.delete(k)),
          get: k => answer(() => shelf.get(k)), getAll: () => answer(() => [...shelf.values()].map(d => structuredClone(d))), getAllKeys: () => answer(() => [...shelf.keys()]),
        }) }
        setTimeout(() => { if (phone.full) { tx.error = new Error('QuotaExceededError'); return tx.onabort?.() } if (work.length) phone.writes++; work.forEach(w => w()); tx.oncomplete?.() }, 4)
        return tx
      },
    }
  }
  globalThis.indexedDB = { open: (_, version) => {
    const r = {}
    later(() => { r.result = database(); if (version > phone.version) { r.onupgradeneeded?.({ oldVersion: phone.version }); phone.version = version } r.onsuccess?.() })
    return r
  } }
  return phone
}
