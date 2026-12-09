import { useState, useEffect } from 'react'

const firstMembers = [
  { id: 1, name: 'Ahmed Hassan', type: 'Student' },
  { id: 2, name: 'Sara Mohamed', type: 'Student' },
  { id: 3, name: 'Dr. Omar Khaled', type: 'Faculty' },
]

export default function Members() {
  const [members, setMembers] = useState([])
  const [name, setName] = useState('')
  const [type, setType] = useState('Student')

  useEffect(() => {
    const saved = localStorage.getItem('members')
    if (saved) {
      setMembers(JSON.parse(saved))
    } else {
      setMembers(firstMembers)
      localStorage.setItem('members', JSON.stringify(firstMembers))
    }
  }, [])

  function saveMembers(list) {
    setMembers(list)
    localStorage.setItem('members', JSON.stringify(list))
  }

  function addMember(e) {
    e.preventDefault()
    if (!name) return
    saveMembers([...members, { id: Date.now(), name, type }])
    setName('')
  }

  function deleteMember(id) {
    saveMembers(members.filter((m) => m.id !== id))
  }

  const input = 'border border-slate-300 rounded px-3 py-2 w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Members</h1>

      <form onSubmit={addMember} className="bg-white rounded-lg shadow p-4 mb-6 grid gap-3 sm:grid-cols-3">
        <input className={input} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <select className={input} value={type} onChange={(e) => setType(e.target.value)}>
          <option>Student</option>
          <option>Faculty</option>
          <option>Staff</option>
        </select>
        <button className="bg-blue-700 hover:bg-blue-800 text-white rounded px-4 py-2">Add Member</button>
      </form>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Type</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-t border-slate-100">
                <td className="p-3 font-medium">{m.name}</td>
                <td className="p-3">{m.type}</td>
                <td className="p-3">
                  <button onClick={() => deleteMember(m.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}