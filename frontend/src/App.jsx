import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'

import Home from './pages/Home'
import Analysis from './pages/Analysis'
import Explainability from './pages/Explainability'
import Performance from './pages/Performance'
import Research from './pages/Research'

export default function App() {
  return (
    <BrowserRouter>

      <ScrollToTop />

      <div className="flex min-h-screen flex-col bg-[#F7F6F2]">

        <Navbar />

        <main className="flex-1">

          <Routes>

            <Route path="/" element={<Home />} />

            <Route
              path="/analysis"
              element={<Analysis />}
            />

            <Route
              path="/explainability"
              element={<Explainability />}
            />

            <Route
              path="/performance"
              element={<Performance />}
            />

            <Route
              path="/research"
              element={<Research />}
            />

          </Routes>

        </main>

        <Footer />

      </div>

    </BrowserRouter>
  )
}