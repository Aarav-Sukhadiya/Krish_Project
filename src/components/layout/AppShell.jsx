import { NavLink, Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import TopBar from './TopBar.jsx'

const mobileItems = [
  { to: '/dashboard', label: 'Next', icon: '◈' },
  { to: '/calendar', label: 'Cal', icon: '▦' },
  { to: '/rooms', label: 'Rooms', icon: '▢' },
  { to: '/groups', label: 'Groups', icon: '◉' },
]

export default function AppShell() {
  return (
    <div className="flex h-full">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto bg-slate-50 pb-20 md:pb-0">
          <Outlet />
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white md:hidden">
          {mobileItems.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium ${
                  isActive ? 'text-brand-700' : 'text-slate-500'
                }`
              }
            >
              <span className="text-base">{it.icon}</span>
              {it.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
