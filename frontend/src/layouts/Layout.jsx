import { useLocation, Outlet } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'

function Layout() {
  const { pathname } = useLocation()
  const isAppShell =
    pathname.startsWith('/dashboard') || pathname.startsWith('/projects')

  if (isAppShell) {
    return (
      <AppShell>
        <Outlet />
      </AppShell>
    )
  }

  return <Outlet />
}

export default Layout
