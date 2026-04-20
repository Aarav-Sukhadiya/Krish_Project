import { useAuth } from '../../hooks/useAuth.js'

export default function TopBar() {
  const { user, logout } = useAuth()
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
      <div className="md:hidden text-base font-semibold tracking-tight text-slate-900">
        CampusCal
      </div>
      <div className="flex items-center gap-3">
        {user && (
          <>
            <div className="hidden text-sm text-slate-600 sm:block">
              {user.displayName || user.email}
            </div>
            <button
              type="button"
              onClick={() => logout()}
              className="btn-ghost text-xs"
            >
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  )
}
