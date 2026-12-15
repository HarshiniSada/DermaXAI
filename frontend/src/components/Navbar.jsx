
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ScanLine, ArrowUpRight, Menu, X } from 'lucide-react'

const links = [
  { name: 'Home', path: '/' },
  { name: 'Analysis', path: '/analysis' },
  { name: 'Explainability', path: '/explainability' },
  { name: 'Performance', path: '/performance' },
  { name: 'Research', path: '/research' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl">

      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
            <ScanLine size={25} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Derma<span className="text-teal-700">XAI</span>
            </h1>

            <p className="text-[10px] font-medium tracking-widest text-slate-500">
              INTELLIGENT DERMATOLOGY
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-teal-700'
                    : 'text-slate-500 hover:text-teal-700'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* Action button */}
        <Link
          to="/analysis"
          className="hidden items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-teal-800 hover:shadow-lg lg:flex"
        >
          Launch Analysis
          <ArrowUpRight size={17} />
        </Link>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-lg p-2 text-slate-700 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="space-y-2 border-t border-slate-200 bg-white px-6 py-4 lg:hidden">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-semibold ${
                  isActive
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </div>
      )}

    </header>
  )
}
