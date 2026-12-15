import { useI18n } from '../i18n'
import { FILE_NAME, expiresOn, sendByWhatsapp } from '../lib/designs'
import { Icon } from './Icons'

export default function DesignGrid({ designs, share = false }) {
  const { t, lang } = useI18n()
  const d = t.designs
  return (
    <>
    {share && <p className="mt-6 rounded-xl bg-[#fff4e5] px-3 py-2 text-[12px] text-[#8a5a1f]">{d.shareHint}</p>}
    <ul className="mt-3 grid gap-4 sm:grid-cols-2">
      {designs.map((design) => (
        <li key={design.id} className="overflow-hidden rounded-2xl border border-black/10 bg-white">
          <img src={design.image} alt={d.alt} loading="lazy" className="w-full" />
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-[12px]">
            <p className="text-ink/55">
              {d.savedOn} {new Date(design.created_at).toLocaleDateString(lang)}<br />
              {d.deletedOn} {expiresOn(design.created_at).toLocaleDateString(lang)}
            </p>
            <a href={design.image} download={FILE_NAME} className="rounded-full border border-black/10 px-4 py-2 transition hover:border-blush">{d.download}</a>
          </div>
          {share && (
            <button type="button" onClick={() => sendByWhatsapp(design.image, d.waMessage)} className="mx-3 mb-3 flex w-[calc(100%-1.5rem)] items-center justify-center gap-2 rounded-full bg-sage px-4 py-2.5 text-[12px] font-medium text-white transition hover:bg-sageDark">
              <Icon name="whatsapp" className="h-4 w-4" /> {d.share}
            </button>
          )}
        </li>
      ))}
    </ul>
    </>
  )
}
