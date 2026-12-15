import { backend } from './backend'

const PENDING = 'halo-pending-design'
const MAX_CHARS = 270000 // about 200 KB of JPEG

// Shrinks the preview canvas to a small JPEG.
export function capture(canvas) {
  let width = Math.min(900, canvas.width)
  let quality = 0.8
  for (;;) {
    const small = document.createElement('canvas')
    small.width = width
    small.height = Math.round((canvas.height * width) / canvas.width)
    small.getContext('2d').drawImage(canvas, 0, 0, small.width, small.height)
    const image = small.toDataURL('image/jpeg', quality)
    if (image.length <= MAX_CHARS || width < 300) return image
    if (quality > 0.55) quality -= 0.1
    else width = Math.round(width * 0.85)
  }
}

export async function saveDesign(image) {
  const { data, error } = await backend.from('designs').insert({ image }).select('id')
  return !error && Boolean(data?.length)
}

// Signing in reloads the page, so the capture waits in this tab until the person is back.
export function keepPending(image) {
  try { sessionStorage.setItem(PENDING, image) } catch { /* storage unavailable */ }
}

export function takePending() {
  try {
    const image = sessionStorage.getItem(PENDING)
    sessionStorage.removeItem(PENDING)
    return image
  } catch {
    return null
  }
}

export function expiresOn(createdAt) {
  const date = new Date(createdAt)
  date.setMonth(date.getMonth() + 3)
  return date
}
