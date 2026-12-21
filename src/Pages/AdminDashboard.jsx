
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  FiHome,
  FiUsers,
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiLogOut,
} from 'react-icons/fi'

import { onAuthStateChanged, signOut } from 'firebase/auth'

import {
  doc,
  getDoc,
  collection,
  collectionGroup,
  getCountFromServer,
  getDocs,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

function AdminDashboard() {
  const navigate = useNavigate()

  const [checkingAccess, setCheckingAccess] = useState(true)
  const [adminName, setAdminName] = useState('Admin')
  const [loggingOut, setLoggingOut] = useState(false)

  const [totalUsers, setTotalUsers] = useState(0)
  const [totalProperties, setTotalProperties] = useState(0)
  const [totalBookings, setTotalBookings] = useState(0)

  const [bookings, setBookings] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(true)

  const getTime = (value) => {
    if (value?.toMillis) return value.toMillis()
    if (value instanceof Date) return value.getTime()
    if (typeof value === 'number') return value
    return 0
  }

  const formatAmount = (amount) => {
    if (amount === undefined || amount === null || amount === '') {
      return '—'
    }

    const numericAmount = Number(
      String(amount).replace(/[₦,\s]/g, '')
    )

    if (Number.isFinite(numericAmount)) {
      return `₦${numericAmount.toLocaleString()}`
    }

    return String(amount)
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate('/login', { replace: true })
        return
      }

      try {
        const userSnapshot = await getDoc(doc(db, 'users', user.uid))

        if (!userSnapshot.exists()) {
          navigate('/dashboard', { replace: true })
          return
        }

        const userData = userSnapshot.data()

        if (userData.role !== 'admin') {
          alert('Access denied. Admins only.')
          navigate('/dashboard', { replace: true })
          return
        }

        setAdminName(userData.name || 'Admin')

        // Total users
        try {
          const snapshot = await getCountFromServer(
            collection(db, 'users')
          )
          setTotalUsers(snapshot.data().count)
        } catch (error) {
          console.error('Unable to fetch users:', error)
        }

        // Total properties
        try {
          // Read the collection documents directly. This uses the same
          // Firestore read permission as the Admin Properties page.
          const snapshot = await getDocs(collection(db, 'properties'))
          setTotalProperties(snapshot.size)
        } catch (error) {
          console.error('Unable to fetch property count:', error)
        }

        // Stay and experience bookings
        try {
          const [staySnapshot, experienceSnapshot] = await Promise.all([
            getDocs(collectionGroup(db, 'stayBookings')),
            getDocs(collectionGroup(db, 'experienceBookings')),
          ])

          const allBookings = [
            ...staySnapshot.docs.map((snapshot) => ({
              snapshot,
              type: 'Stay',
            })),
            ...experienceSnapshot.docs.map((snapshot) => ({
              snapshot,
              type: 'Experience',
            })),
          ]

          setTotalBookings(allBookings.length)

          const userIds = [
            ...new Set(
              allBookings
                .map(({ snapshot }) => snapshot.ref.parent.parent?.id)
                .filter(Boolean)
            ),
          ]

          const profileResults = await Promise.all(
            userIds.map(async (userId) => {
              try {
                const profileSnapshot = await getDoc(
                  doc(db, 'users', userId)
                )

                return [
                  userId,
                  profileSnapshot.exists()
                    ? profileSnapshot.data()
                    : {},
                ]
              } catch (error) {
                console.error('Unable to fetch guest profile:', error)
                return [userId, {}]
              }
            })
          )

          const profiles = Object.fromEntries(profileResults)

          const formattedBookings = allBookings.map(
            ({ snapshot, type }) => {
              const data = snapshot.data()
              const userId = snapshot.ref.parent.parent?.id
              const profile = profiles[userId] || {}

              const dateValue =
                data.bookedAt ||
                data.createdAt ||
                data.paidAt

              return {
                id: snapshot.id,
                guest:
                  profile.name ||
                  data.guestName ||
                  data.userName ||
                  data.guest ||
                  data.userEmail ||
                  'Guest',
                property:
                  data.propertyTitle ||
                  data.propertyName ||
                  data.experienceTitle ||
                  data.title ||
                  data.name ||
                  (type === 'Experience'
                    ? 'Experience'
                    : 'Stay booking'),
                amount:
                  data.totalAmount ??
                  data.totalPrice ??
                  data.amount ??
                  data.price,
                status:
                  data.paymentStatus ||
                  data.status ||
                  'Booked',
                type,
                sortTime: getTime(dateValue),
              }
            }
          )

          formattedBookings.sort(
            (a, b) => b.sortTime - a.sortTime
          )

          setBookings(formattedBookings.slice(0, 10))
        } catch (error) {
          console.error('Unable to fetch bookings:', error)
          setBookings([])
        } finally {
          setBookingsLoading(false)
        }

        setCheckingAccess(false)
      } catch (error) {
        console.error('Admin verification error:', error)
        alert('Unable to verify admin access. Please try again.')
        navigate('/dashboard', { replace: true })
      }
    })

    return () => unsubscribe()
  }, [navigate])

  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      await signOut(auth)
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout error:', error)
      alert('Unable to log out. Please try again.')
      setLoggingOut(false)
    }
  }

  const stats = [
    {
      title: 'Total Users',
      value: totalUsers.toLocaleString(),
      icon: <FiUsers />,
      change: 'Live',
    },
    {
      title: 'Properties',
      value: totalProperties.toLocaleString(),
      icon: <FiHome />,
      change: 'Live',
    },
    {
      title: 'Total Bookings',
      value: totalBookings.toLocaleString(),
      icon: <FiCalendar />,
      change: 'Live',
    },
    {
      title: 'Demo Revenue',
      value: '₦2.4M',
      icon: <FiCreditCard />,
      change: 'Demo',
    },
  ]

  if (checkingAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-emerald-800 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">
            Verifying admin access...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col p-6">

        <h1 className="text-3xl font-bold text-emerald-900 mb-10">
          roamly<span className="text-amber-500">.</span>
        </h1>

        <p className="text-xs text-gray-400 font-semibold mb-4">
          ADMIN MENU
        </p>

        <nav className="space-y-2">

          <a
            href="#overview"
            className="flex items-center gap-3 bg-emerald-50 text-emerald-900 rounded-xl px-4 py-3 font-semibold"
          >
            <FiHome /> Overview
          </a>

          <a
            href="#bookings"
            className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3"
          >
            <FiCalendar /> Bookings
          </a>

          <Link
            to="/admin/properties"
            className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3"
          >
            <FiMapPin /> Properties
          </Link>

          <a
            href="#payments"
            className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3"
          >
            <FiCreditCard /> Payments
          </a>

          <a
            href="#users"
            className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3"
          >
            <FiUsers /> Users
          </a>

        </nav>

        <div className="mt-auto bg-emerald-50 rounded-2xl p-4">
          <p className="text-sm font-semibold text-emerald-900">
            Roamly Admin
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {adminName}
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-5 md:p-8">

        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">

          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h2>
            <p className="text-gray-500 mt-1">
              Welcome back, {adminName}.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold">
              {adminName.charAt(0).toUpperCase()}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                {adminName}
              </p>
              <p className="text-xs text-gray-500">
                Administrator
              </p>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-red-100 transition disabled:opacity-60"
            >
              <FiLogOut />
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>

          </div>
        </header>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-7">
          <p className="text-sm text-amber-800 font-medium">
            Users, Properties and Bookings are connected to Firebase.
            Revenue is currently demo data.
          </p>
        </div>

        {/* Statistics */}
        <section
          id="overview"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9"
        >

          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
            >

              <div className="flex justify-between items-center">

                <div className="w-11 h-11 bg-emerald-50 text-emerald-900 rounded-xl flex items-center justify-center text-xl">
                  {stat.icon}
                </div>

                <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                  {stat.change}
                </span>

              </div>

              <p className="text-sm text-gray-500 mt-5">
                {stat.title}
              </p>

              <h3 className="text-2xl font-bold text-gray-900 mt-1">
                {stat.value}
              </h3>

            </div>
          ))}

        </section>

        {/* Recent Bookings */}
        <section
          id="bookings"
          className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
        >

          <div className="p-5 md:p-6">
            <h3 className="text-lg font-bold text-gray-900">
              Recent Bookings
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Latest stay and experience bookings on Roamly.
            </p>
          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left min-w-[700px]">

              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-4">Booking ID</th>
                  <th className="px-6 py-4">Guest</th>
                  <th className="px-6 py-4">Booking</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody>

                {bookingsLoading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                      Loading bookings...
                    </td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                      No bookings found yet.
                    </td>
                  </tr>
                ) : (
                  bookings.map((booking) => (
                    <tr
                      key={`${booking.type}-${booking.id}`}
                      className="border-t border-gray-100"
                    >

                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                        {booking.id.slice(0, 10)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {booking.guest}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {booking.property}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                        {formatAmount(booking.amount)}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {booking.type}
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700">
                          {booking.status}
                        </span>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>
            </table>

          </div>
        </section>

        <p className="text-center text-xs text-gray-400 mt-8">
          © 2026 Roamly. Admin Dashboard.
        </p>

      </main>
    </div>
  )
}

export default AdminDashboard
