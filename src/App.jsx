import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import NotFound from './pages/NotFound'
import Home from './pages/Home'
import CustomDesign from './pages/CustomDesign'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import MyDesigns from './pages/MyDesigns'

export default function App() {
  // A new page starts at the top, unless the address points at a section.
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/custom-design" element={<CustomDesign />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/my-designs" element={<MyDesigns />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
