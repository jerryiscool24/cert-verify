import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { VerifyPage } from './pages/VerifyPage'
import { RegisterPage } from './pages/RegisterPage'
import { RevokePage } from './pages/RevokePage'
import { AuditPage } from './pages/AuditPage'

function NavItem({ to, end, children }: { to: string; end?: boolean; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? 'bg-indigo-100 text-indigo-700'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2 text-gray-900 font-semibold text-sm">
            <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            CertVerify
          </NavLink>

          <nav className="flex items-center gap-1">
            <NavItem to="/" end>Verify</NavItem>
            <NavItem to="/audit">Audit</NavItem>
            <div className="w-px h-5 bg-gray-200 mx-1" />
            <NavItem to="/admin/register">Register</NavItem>
            <NavItem to="/admin/revoke">Revoke</NavItem>
            <NavItem to="/admin/audit">Admin Audit</NavItem>
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<VerifyPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/admin/register" element={<RegisterPage />} />
          <Route path="/admin/revoke" element={<RevokePage />} />
          <Route path="/admin/audit" element={<AuditPage />} />
          <Route path="*" element={<VerifyPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
