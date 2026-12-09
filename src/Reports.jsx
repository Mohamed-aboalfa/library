import { useState, useEffect } from 'react'

const FINE_PER_DAY = 5

function daysLate(loan) {
  const diff = Math.floor((new Date() - new Date(loan.dueDate)) / 86400000)
  return diff > 0 ? diff : 0
}

export default function Reports() {
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [loans, setLoans] = useState([])
  const [tab, setTab] = useState('borrowed')

  useEffect(() => {
    setBooks(JSON.parse(localStorage.getItem('books') || '[]'))
    setMembers(JSON.parse(localStorage.getItem('members') || '[]'))
    setLoans(JSON.parse(localStorage.getItem('loans') || '[]'))
  }, [])

  const bookTitle = (id) => books.find((b) => b.id === id)?.title
  const memberName = (id) => members.find((m) => m.id === id)?.name

  const borrowed = loans.filter((l) => !l.returned)
  const overdue = borrowed.filter((l) => daysLate(l) > 0)

  const popular = books
    .map((b) => ({ ...b, times: loans.filter((l) => l.bookId === b.id).length }))
    .sort((a, b) => b.times - a.times)

  const tabs = [['borrowed', 'Borrowed'], ['overdue', 'Overdue'], ['popular', 'Popular']]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Reports</h1>

      <div className="flex gap-2 mb-4">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={'px-4 py-2 rounded text-sm font-semibold ' + (tab === key ? 'bg-blue-700 text-white' : 'bg-white hover:bg-slate-200')}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        {tab !== 'popular' ? (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Book</th>
                <th className="p-3">Member</th>
                <th className="p-3">Due</th>
                {tab === 'overdue' && <th className="p-3">Fine</th>}
              </tr>
            </thead>
            <tbody>
              {(tab === 'borrowed' ? borrowed : overdue).map((l) => (
                <tr key={l.id} className="border-t border-slate-100">
                  <td className="p-3 font-medium">{bookTitle(l.bookId)}</td>
                  <td className="p-3">{memberName(l.memberId)}</td>
                  <td className="p-3">{l.dueDate}</td>
                  {tab === 'overdue' && (
                    <td className="p-3 text-red-600 font-semibold">{daysLate(l) * FINE_PER_DAY} EGP</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Title</th>
                <th className="p-3">Times borrowed</th>
              </tr>
            </thead>
            <tbody>
              {popular.map((b, i) => (
                <tr key={b.id} className="border-t border-slate-100">
                  <td className="p-3">{i + 1}</td>
                  <td className="p-3 font-medium">{b.title}</td>
                  <td className="p-3">{b.times}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}