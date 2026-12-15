import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { canShareImage, sendByWhatsapp, shareImage } from '../lib/designs'
import { Icon } from './Icons'

// Confirms a save and offers to share the capture.
export default function SavedDialog({ image, onClose, showLink = false }) {
  const { t } = useI18n()
  const d = t.designs
  useEffect(() => {
    if (!image) return undefined
    const onKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [image, onClose])

  if (!image) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="saved-title" className="max-h-full w-full max-w-md overflow-auto rounded-[24px] bg-[#fffdfb] p-5 text-center shadow-2xl">
        <h3 id="saved-title" className="font-display text-3xl">{d.savedTitle}</h3>
        <img src={image} alt={d.alt} className="mx-auto mt-3 max-h-[38svh] w-auto rounded-2xl" />
        <div className="mt-4 grid gap-2">
          {canShareImage(image) && (
            <button type="button" autoFocus onClick={() => shareImage(image, d.waMessage)} className="rounded-full bg-blush px-5 py-3 text-sm font-medium text-white transition hover:bg-blushDark">{d.shareImage}</button>
          )}
          <button type="button" onClick={() => sendByWhatsapp(image, d.waMessage)} className="flex items-center justify-center gap-2 rounded-full bg-sage px-5 py-3 text-sm font-medium text-white transition hover:bg-sageDark">
            <Icon name="whatsapp" className="h-4 w-4" /> {d.share}
          </button>
          <p className="text-[12px] leading-4 text-ink/55">{d.dialogHint}</p>
          {showLink && <Link to="/my-designs" className="rounded-full border border-black/10 bg-white px-5 py-3 text-sm">{d.see}</Link>}
          <button type="button" onClick={onClose} className="py-2 text-sm text-ink/55 underline underline-offset-4">{d.close}</button>
        </div>
      </div>
    </div>
  )
}
