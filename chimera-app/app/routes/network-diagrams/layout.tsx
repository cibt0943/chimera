import { Outlet } from 'react-router'
import { requireNetworkDiagrams } from '~/lib/network-diagrams.server'

export const middleware = [requireNetworkDiagrams]

export default function Layout() {
  return (
    <div>
      <Outlet />
    </div>
  )
}
