import { useState, useEffect } from 'react'

const LOAN_DAYS = 14
const FINE_PER_DAY = 5

function daysLate(loan) {
  const end = loan.returned ? new Date(loan.returnDate) : new Date()
  const diff = Math.floor((end - new Date(loan.dueDate)) / 86400000)
  return diff > 0 ? diff : 0
}

export default function Borrowing() {
  const [books, setBooks] = useState([])
  const [members, setMembers] = useState([])
  const [loans, setLoans] = useState([])
  const [reservations, setReservations] = useState([])
  const [memberId, setMemberId] = useState('')
  const [bookId, setBookId] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setBooks(JSON.parse(localStorage.getItem('books') || '[]'))
    setMembers(JSON.parse(localStorage.getItem('members') || '[]'))
    setLoans(JSON.parse(localStorage.getItem('loans') || '[]'))
    setReservations(JSON.parse(localStorage.getItem('reservations') || '[]'))
  }, [])

  function saveLoans(list) {
    setLoans(list)
    localStorage.setItem('loans', JSON.stringify(list))
  }

  function saveReservations(list) {
    setReservations(list)
    localStorage.setItem('reservations', JSON.stringify(list))
  }

  function bookTitle(id) {
    return books.find((b) => b.id === id)?.title
  }

  function memberName(id) {
    return members.find((m) => m.id === id)?.name
  }

  function availableCopies(book) {
    const out = loans.filter((l) => l.bookId === book.id && !l.returned).length
    return book.copies - out
  }

  function borrow() {
    if (!memberId || !bookId) {
      setMessage('Please choose a member and a book')
      return
    }
    const book = books.find((b) => b.id === Number(bookId))

    // book not available -> add to waiting list (reserve)
    if (availableCopies(book) <= 0) {
      const alreadyReserved = reservations.some(
        (r) => r.bookId === book.id && r.memberId === Number(memberId)
      )
      if (alreadyReserved) {
        setMessage('This member already reserved this book')
        return
      }
      saveReservations([...reservations, { id: Date.now(), bookId: book.id, memberId: Number(memberId) }])
      setMessage('Book is not available, added to the waiting list')
      return
    }

    const due = new Date()
    due.setDate(due.getDate() + LOAN_DAYS)
    const newLoan = {
      id: Date.now(),
      bookId: book.id,
      memberId: Number(memberId),
      dueDate: due.toISOString().slice(0, 10),
      returned: false,
      returnDate: null,
    }
    saveLoans([...loans, newLoan])
    setMessage('Book issued. Due date: ' + newLoan.dueDate)
  }

  function giveBack(id) {
    const today = new Date().toISOString().slice(0, 10)
    const updated = loans.map((l) => (l.id === id ? { ...l, returned: true, returnDate: today } : l))
    saveLoans(updated)

    const loan = updated.find((l) => l.id === id)
    const fine = daysLate(loan) * FINE_PER_DAY
    setMessage(fine > 0 ? 'Returned late. Fine: ' + fine + ' EGP' : 'Book returned. No fine.')
  }

  function cancelReservation(id) {
    saveReservations(reservations.filter((r) => r.id !== id))
  }

  const active = loans.filter((l) => !l.returned)
  const input = 'border border-slate-300 rounded px-3 py-2 w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Borrowing & Returns</h1>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <select className={input} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="">Select member</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <select className={input} value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">Select book</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>{b.title} ({availableCopies(b)} available)</option>
            ))}
          </select>
          <button onClick={borrow} className="bg-blue-700 hover:bg-blue-800 text-white rounded px-4 py-2">
            Borrow / Reserve
          </button>
        </div>
        {message && <p className="mt-3 text-sm bg-blue-50 text-blue-800 p-2 rounded">{message}</p>}
      </div>

      <h2 className="font-semibold text-lg mb-2">Borrowed now</h2>
      <div className="bg-white rounded-lg shadow overflow-x-auto mb-6">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Book</th>
              <th className="p-3">Member</th>
              <th className="p-3">Due</th>
              <th className="p-3">Fine</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {active.map((l) => (
              <tr key={l.id} className="border-t border-slate-100">
                <td className="p-3 font-medium">{bookTitle(l.bookId)}</td>
                <td className="p-3">{memberName(l.memberId)}</td>
                <td className="p-3">{l.dueDate}</td>
                <td className={'p-3 ' + (daysLate(l) > 0 ? 'text-red-600 font-semibold' : 'text-slate-400')}>
                  {daysLate(l) > 0 ? daysLate(l) * FINE_PER_DAY + ' EGP' : '—'}
                </td>
                <td className="p-3">
                  <button onClick={() => giveBack(l.id)} className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded">
                    Return
                  </button>
                </td>
              </tr>
            ))}
            {active.length === 0 && (
              <tr><td colSpan="5" className="p-4 text-slate-500">No borrowed books.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 className="font-semibold text-lg mb-2">Waiting list</h2>
      <div className="bg-white rounded-lg shadow p-4">
        {reservations.map((r) => (
          <div key={r.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
            <span>{bookTitle(r.bookId)} — {memberName(r.memberId)}</span>
            <button onClick={() => cancelReservation(r.id)} className="text-red-600 hover:underline text-sm">Cancel</button>
          </div>
        ))}
        {reservations.length === 0 && <p className="text-slate-500 text-sm">No reservations.</p>}
      </div>
    </div>
  )
}