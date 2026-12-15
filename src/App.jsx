import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import CustomDesign from './pages/CustomDesign'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import MyDesigns from './pages/MyDesigns'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/custom-design" element={<CustomDesign />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/my-designs" element={<MyDesigns />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
