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

const WHATSAPP = '14703831727'
export const FILE_NAME = 'halo-arch-design.jpg'

// A web page can't attach a file to a chosen WhatsApp chat: the image is
// downloaded, then the business chat opens so the person can attach it.
export function sendByWhatsapp(image, message) {
  const link = document.createElement('a')
  link.href = image
  link.download = FILE_NAME
  link.click()
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
}

function toFile(image) {
  const bytes = Uint8Array.from(atob(image.split(',')[1]), (c) => c.charCodeAt(0))
  return new File([bytes], FILE_NAME, { type: 'image/jpeg' })
}

// The device's share menu, which attaches the image itself. Not every browser has it.
export function canShareImage(image) {
  try {
    return Boolean(navigator.canShare?.({ files: [toFile(image)] }))
  } catch {
    return false
  }
}

export function shareImage(image, text) {
  // Closing the share menu rejects the promise; that is not an error.
  navigator.share({ files: [toFile(image)], text }).catch(() => {})
}
