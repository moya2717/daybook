// Hands you a file. On iPhone the share sheet offers "Save to Files", printing or AirDrop. False means you closed it.
export async function share(file) {
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }) } catch (e) { if (e.name === 'AbortError') return false; throw e }
  } else {
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name })
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  }
  return true
}
