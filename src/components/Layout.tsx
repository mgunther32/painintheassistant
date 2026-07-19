import { type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Home, Dumbbell, Salad, TrendingUp, MoreHorizontal } from 'lucide-react'
import { cx } from '../lib/utils'

const TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/workouts', label: 'Train', icon: Dumbbell },
  { to: '/nutrition', label: 'Fuel', icon: Salad },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/more', label: 'More', icon: MoreHorizontal },
]

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col">
      <main className="flex-1 px-4 pb-28 pt-2">{children}</main>
      <TabBar />
    </div>
  )
}

function TabBar() {
  const loc = useLocation()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/85 backdrop-blur-xl pb-safe">
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-2">
        {TABS.map((t) => {
          const active =
            t.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(t.to)
          const Icon = t.icon
          return (
            <NavLink
              key={t.to}
              to={t.to}
              className="flex flex-1 flex-col items-center gap-1 py-1.5"
            >
              <Icon
                size={23}
                className={cx('transition', active ? 'text-brand-400' : 'text-faint')}
                strokeWidth={active ? 2.4 : 2}
              />
              <span
                className={cx(
                  'text-[10px] font-medium transition',
                  active ? 'text-brand-400' : 'text-faint',
                )}
              >
                {t.label}
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

// A reusable page header with an optional back action / trailing slot.
export function PageHeader({
  title,
  subtitle,
  trailing,
}: {
  title: string
  subtitle?: string
  trailing?: ReactNode
}) {
  return (
    <header className="mb-4 flex items-end justify-between pt-2">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-soft">{subtitle}</p>}
      </div>
      {trailing}
    </header>
  )
}
