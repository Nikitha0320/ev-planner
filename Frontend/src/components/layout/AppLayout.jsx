import { useState } from 'react'
import Sidebar from '../Sidebar'
import Navbar from '../Navbar'

function AppLayout({ title, subtitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Navbar
          title={title}
          subtitle={subtitle}
          onMenuOpen={() => setSidebarOpen(true)}
        />
        <main className="page-content">{children}</main>
      </div>
    </div>
  )
}

export default AppLayout
