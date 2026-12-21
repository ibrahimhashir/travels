
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
} from 'firebase/firestore'

import {
  FiUsers,
  FiSearch,
  FiEdit2,
  FiX,
  FiSave,
  FiArrowLeft,
} from 'react-icons/fi'

import { auth, db } from '../firebase/config'

function AdminUsers() {
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)

  // Verify admin and load users
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate('/login', { replace: true })
        return
      }

      try {
        const adminSnapshot = await getDoc(
          doc(db, 'users', user.uid)
        )

        if (
          !adminSnapshot.exists() ||
          adminSnapshot.data().role !== 'admin'
        ) {
          alert('Access denied. Admins only.')
          navigate('/dashboard', { replace: true })
          return
        }

        const snapshot = await getDocs(collection(db, 'users'))

        const userList = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }))

        userList.sort((a, b) =>
          (a.name || '').localeCompare(b.name || '')
        )

        setUsers(userList)
      } catch (error) {
        console.error('Unable to load users:', error)
        alert('Unable to load registered users.')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [navigate])

  // Open edit modal
  const openEditor = (user) => {
    setSelectedUser(user)
    setEditName(user.name || '')
  }

  // Update user profile
  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!selectedUser || !editName.trim()) {
      alert('Please enter a valid name.')
      return
    }

    try {
      setSaving(true)

      await updateDoc(
        doc(db, 'users', selectedUser.id),
        {
          name: editName.trim(),
        }
      )

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === selectedUser.id
            ? { ...user, name: editName.trim() }
            : user
        )
      )

      setSelectedUser(null)
      alert('User profile updated successfully!')
    } catch (error) {
      console.error('Update user error:', error)
      alert('Unable to update this user. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Search users
  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase()

    return (
      (user.name || '').toLowerCase().includes(searchValue) ||
      (user.email || '').toLowerCase().includes(searchValue)
    )
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600 font-medium">
          Loading registered users...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-5 md:p-8">

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

          <div>
            <Link
              to="/admin"
              className="flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-4"
            >
              <FiArrowLeft /> Back to Dashboard
            </Link>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Users Management
            </h1>

            <p className="text-gray-500 mt-1">
              Manage all registered Roamly users.
            </p>
          </div>

          <div className="bg-white rounded-xl px-5 py-3 border border-gray-100 flex items-center gap-3">
            <FiUsers className="text-emerald-800 text-xl" />

            <div>
              <p className="text-xs text-gray-500">
                Total Users
              </p>
              <p className="text-xl font-bold text-gray-900">
                {users.length}
              </p>
            </div>
          </div>

        </div>

        {/* Search */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-6">

          <div className="relative max-w-md">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full border border-gray-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-emerald-800"
            />
          </div>

        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          <div className="p-5 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">
              Registered Users
            </h2>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left min-w-[700px]">

              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                      No registered users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-t border-gray-100 hover:bg-gray-50"
                    >

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                            {(user.name || 'U').charAt(0).toUpperCase()}
                          </div>

                          <span className="font-semibold text-gray-800">
                            {user.name || 'Unnamed User'}
                          </span>

                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {user.email || 'No email'}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          user.role === 'admin'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {user.role || 'user'}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() => openEditor(user)}
                          className="flex items-center gap-2 text-emerald-800 font-semibold hover:text-emerald-950"
                        >
                          <FiEdit2 />
                          Edit Profile
                        </button>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        </div>

        {/* Edit User Modal */}
        {selectedUser && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

            <div className="bg-white rounded-2xl w-full max-w-md p-6">

              <div className="flex justify-between items-center mb-6">

                <h2 className="text-xl font-bold text-gray-900">
                  Edit User Profile
                </h2>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-500 hover:text-red-600"
                >
                  <FiX size={22} />
                </button>

              </div>

              <form onSubmit={handleUpdate} className="space-y-5">

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                    className="w-full border rounded-xl px-4 py-3 outline-none focus:border-emerald-800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={selectedUser.email || ''}
                    disabled
                    className="w-full border rounded-xl px-4 py-3 bg-gray-100 text-gray-500"
                  />

                  <p className="text-xs text-gray-400 mt-2">
                    Email cannot be changed from this form.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Account Role
                  </label>

                  <input
                    type="text"
                    value={selectedUser.role || 'user'}
                    disabled
                    className="w-full border rounded-xl px-4 py-3 bg-gray-100 text-gray-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-emerald-800 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-900 disabled:opacity-60"
                >
                  <FiSave />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>

              </form>

            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminUsers
