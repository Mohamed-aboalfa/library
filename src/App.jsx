import { Routes, Route, NavLink } from 'react-router-dom'
import Books from './Books'
import Members from './Members'
import Borrowing from './Borrowing'
import Reports from './Reports'
import "./App.css"
const links = [
  ['/', 'Books'],
  ['/members', 'Members'],
  ['/borrowing', 'Borrowing'],
  ['/reports', 'Reports'],
]

export default function App() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <nav className="bg-blue-800 text-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
          <span className="font-bold text-lg">📚 University Library</span>
          <div className="flex gap-1">
            {links.map(([path, label]) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  'px-3 py-1 rounded text-sm ' + (isActive ? 'bg-white text-blue-800 font-semibold' : 'hover:bg-blue-700')
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto p-4 fade-in">
        <Routes>
          <Route path="/" element={<Books />} />
          <Route path="/members" element={<Members />} />
          <Route path="/borrowing" element={<Borrowing />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </div>
    </div>
  )
}