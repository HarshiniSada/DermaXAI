
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const links = [
  { name: 'Overview', path: '/' },
  { name: 'Analysis', path: '/analysis' },
  { name: 'Explainability', path: '/explainability' },
  { name: 'Performance', path: '/performance' },
  { name: 'Research', path: '/research' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-[#DCE5ED] bg-[#F7F6F2]">

      <nav
        aria-label="Main navigation"
        className="page-container flex min-h-[88px] items-center justify-between gap-8 py-5"
      >

        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="shrink-0"
        >
          <div className="font-serif text-[28px] font-semibold leading-none tracking-tight text-[#142D4E]">
            DermaXAI
          </div>

          <p className="mt-2 text-[11px] font-medium tracking-wide text-[#526D82]">
            Dermoscopic Imaging Research
          </p>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={({ isActive }) =>
                `relative whitespace-nowrap py-3 text-[14px] transition-colors duration-200 ${
                  isActive
                    ? 'font-semibold text-[#142D4E]'
                    : 'font-medium text-[#526D82] hover:text-[#142D4E]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.name}

                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-[2px] bg-[#142D4E]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-md p-2 text-[#142D4E] transition-colors hover:bg-[#DCE5ED] lg:hidden"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#DCE5ED] bg-[#F7F6F2] px-5 py-5 lg:hidden"
        >
          <div className="space-y-1">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block rounded-md px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#DCE5ED] font-semibold text-[#142D4E]'
                      : 'font-medium text-[#526D82] hover:bg-white'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>
        </div>
      )}

    </header>
  )
}
