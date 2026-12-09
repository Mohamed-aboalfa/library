import { useState, useEffect } from 'react'

const firstBooks = [
  { id: 1, title: 'Clean Code', author: 'Robert Martin', category: 'Programming', copies: 3 },
  { id: 2, title: 'Introduction to Algorithms', author: 'Thomas Cormen', category: 'Computer Science', copies: 2 },
  { id: 3, title: 'Calculus', author: 'James Stewart', category: 'Mathematics', copies: 4 },
]

export default function Books() {
  const [books, setBooks] = useState([])
  const [loans, setLoans] = useState([])
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [category, setCategory] = useState('')
  const [copies, setCopies] = useState(1)

  useEffect(() => {
    const savedBooks = localStorage.getItem('books')
    if (savedBooks) {
      setBooks(JSON.parse(savedBooks))
    } else {
      setBooks(firstBooks)
      localStorage.setItem('books', JSON.stringify(firstBooks))
    }
    setLoans(JSON.parse(localStorage.getItem('loans') || '[]'))
  }, [])

  function saveBooks(list) {
    setBooks(list)
    localStorage.setItem('books', JSON.stringify(list))
  }

  function addBook(e) {
    e.preventDefault()
    if (!title || !author) return
    saveBooks([...books, { id: Date.now(), title, author, category, copies: Number(copies) }])
    setTitle('')
    setAuthor('')
    setCategory('')
    setCopies(1)
  }

  function deleteBook(id) {
    saveBooks(books.filter((b) => b.id !== id))
  }

  function available(book) {
    const out = loans.filter((l) => l.bookId === book.id && !l.returned).length
    return book.copies - out
  }

  const shown = books.filter((b) =>
    (b.title + b.author + b.category).toLowerCase().includes(search.toLowerCase())
  )

  const input = 'border border-slate-300 rounded px-3 py-2 w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Books</h1>

      <form onSubmit={addBook} className="bg-white rounded-lg shadow p-4 mb-6 grid gap-3 sm:grid-cols-5">
        <input className={input} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={input} placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <input className={input} placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
        <input className={input} type="number" min="1" value={copies} onChange={(e) => setCopies(e.target.value)} />
        <button className="bg-blue-700 hover:bg-blue-800 text-white rounded px-4 py-2">Add Book</button>
      </form>

      <input
        className={input + ' mb-4'}
        placeholder="Search by title, author or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">Author</th>
              <th className="p-3">Category</th>
              <th className="p-3">Availability</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b.id} className="border-t border-slate-100">
                <td className="p-3 font-medium">{b.title}</td>
                <td className="p-3">{b.author}</td>
                <td className="p-3">{b.category}</td>
                <td className="p-3">
                  {available(b) > 0 ? (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                      {available(b)} of {b.copies} available
                    </span>
                  ) : (
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-semibold">Not available</span>
                  )}
                </td>
                <td className="p-3">
                  <button onClick={() => deleteBook(b.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}