import { NavLink } from 'react-router-dom'

const items = [
  { to: '/dashboard', label: "What's Next", icon: '◈' },
  { to: '/calendar', label: 'Calendar', icon: '▦' },
  { to: '/rooms', label: 'Free Rooms', icon: '▢' },
  { to: '/groups', label: 'Groups', icon: '◉' },
  { to: '/settings', label: 'Settings', icon: '◌' },
]

export default function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white md:block">
      <div className="p-4">
        <div className="text-base font-semibold tracking-tight text-slate-900">CampusCal</div>
        <div className="text-xs text-slate-500">Your campus, scheduled.</div>
      </div>
      <nav className="flex flex-col gap-1 p-2">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <span className="text-base">{it.icon}</span>
            {it.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
