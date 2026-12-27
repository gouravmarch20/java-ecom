import { NavLink } from 'react-router-dom'

const links = [
  { to: '/products', label: '🛍️ Products' },
  { to: '/categories', label: '📦 Categories' },
  { to: '/orders', label: '🛒 Orders' },
  { to: '/reviews', label: '⭐ Reviews' },
]

export default function Navbar() {
  return (
    <nav className="bg-indigo-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-6">
        <span className="font-bold text-lg tracking-tight mr-4">FakeCommerce</span>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `text-sm font-medium px-3 py-1.5 rounded-md transition-colors ${
                isActive ? 'bg-white text-indigo-700' : 'hover:bg-indigo-600'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
