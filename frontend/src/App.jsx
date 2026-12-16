
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'

import Home from './pages/Home'
import Analysis from './pages/Analysis'

export default function App() {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <div className="flex min-h-screen flex-col bg-[#F7F6F2]">

        <Navbar />

        <main className="flex-1">

          <Routes>

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/analysis"
              element={<Analysis />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>

        </main>

        <Footer />

      </div>

    </BrowserRouter>
  )
}
