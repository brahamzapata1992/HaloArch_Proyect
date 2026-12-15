import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useI18n } from '../i18n'

export default function NotFound() {
  const { t } = useI18n()
  const n = t.notFound
  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
        <p className="font-display text-7xl text-blushDark">404</p>
        <h1 className="mt-2 font-display text-4xl">{n.title}</h1>
        <p className="mt-3 text-sm text-ink/60">{n.copy}</p>
        <Link to="/" className="mt-6 rounded-full bg-blush px-7 py-3 text-sm text-white">{n.home}</Link>
      </main>
      <Footer />
    </>
  )
}
