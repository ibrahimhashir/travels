
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { onAuthStateChanged } from 'firebase/auth'

import {
  collectionGroup,
  doc,
  getDoc,
  getDocs,
} from 'firebase/firestore'

import {
  FiHome,
  FiUsers,
  FiMapPin,
  FiCreditCard,
  FiCalendar,
  FiArrowLeft,
  FiRefreshCw,
} from 'react-icons/fi'

import { auth, db } from '../firebase/config'

function AdminPayments() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [payments, setPayments] = useState([])
  const [totalPaid, setTotalPaid] = useState(0)
  const [totalUnpaid, setTotalUnpaid] = useState(0)

  const formatAmount = (amount) => {
    const value = Number(String(amount ?? 0).replace(/[₦,\s]/g, ''))
    return Number.isFinite(value) ? `₦${value.toLocaleString()}` : '—'
  }

  const loadPayments = async () => {
    setLoading(true)

    try {
      const [staySnapshot, experienceSnapshot] = await Promise.all([
        getDocs(collectionGroup(db, 'stayBookings')),
        getDocs(collectionGroup(db, 'experienceBookings')),
      ])

      const records = [
        ...staySnapshot.docs.map((item) => ({
          item,
          type: 'Stay',
        })),
        ...experienceSnapshot.docs.map((item) => ({
          item,
          type: 'Experience',
        })),
      ]

      const userIds = [
        ...new Set(
          records
            .map(({ item }) => item.ref.parent.parent?.id)
            .filter(Boolean)
        ),
      ]

      const profileResults = await Promise.all(
        userIds.map(async (uid) => {
          try {
            const profile = await getDoc(doc(db, 'users', uid))
            return [uid, profile.exists() ? profile.data() : {}]
          } catch {
            return [uid, {}]
          }
        })
      )

      const profiles = Object.fromEntries(profileResults)

      const formatted = records.map(({ item, type }) => {
        const data = item.data()
        const uid = item.ref.parent.parent?.id
        const profile = profiles[uid] || {}

        const status = data.paymentStatus || 'Not recorded'

        return {
          id: item.id,
          guest: profile.name || data.guestName || data.userEmail || 'Guest',
          email: profile.email || data.userEmail || '—',
          booking: data.propertyTitle ||
            data.propertyName ||
            data.experienceTitle ||
            data.title ||
            (type === 'Stay' ? 'Stay booking' : 'Experience'),
          amount: data.totalAmount ?? data.totalPrice ?? data.amount ?? data.price ?? 0,
          method: data.paymentMethod || 'Not recorded',
          status,
          type,
          date: data.paidAt || data.bookedAt || data.createdAt,
        }
      })

      formatted.sort((a, b) => {
        const first = a.date?.toMillis?.() || 0
        const second = b.date?.toMillis?.() || 0
        return second - first
      })

      setPayments(formatted)

      const paid = formatted.filter(
        (payment) => payment.status.toLowerCase() === 'paid'
      )

      const unpaid = formatted.filter(
        (payment) => payment.status.toLowerCase() !== 'paid'
      )

      setTotalPaid(paid.length)
      setTotalUnpaid(unpaid.length)
    } catch (error) {
      console.error('Payments loading error:', error)
      alert('Unable to load payment records. Check the console.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate('/login', { replace: true })
        return
      }

      try {
        const profile = await getDoc(doc(db, 'users', user.uid))

        if (!profile.exists() || profile.data().role !== 'admin') {
          alert('Access denied. Admins only.')
          navigate('/dashboard', { replace: true })
          return
        }

        await loadPayments()
      } catch (error) {
        console.error('Admin verification error:', error)
        navigate('/dashboard', { replace: true })
      }
    })

    return () => unsubscribe()
  }, [navigate])

  const revenue = payments
    .filter((payment) => payment.status.toLowerCase() === 'paid')
    .reduce((sum, payment) => {
      const amount = Number(
        String(payment.amount ?? 0).replace(/[₦,\s]/g, '')
      )
      return sum + (Number.isFinite(amount) ? amount : 0)
    }, 0)

  return (
    <div className="min-h-screen bg-gray-50 flex">

      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col p-6">
        <Link to="/admin" className="text-3xl font-bold text-emerald-900 mb-10">
          roamly<span className="text-amber-500">.</span>
        </Link>

        <p className="text-xs text-gray-400 font-semibold mb-4">
          ADMIN MENU
        </p>

        <nav className="space-y-2">
          <Link to="/admin" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiHome /> Overview
          </Link>

          <Link to="/admin/properties" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiMapPin /> Properties
          </Link>

          <Link to="/admin/users" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiUsers /> Users
          </Link>

          <Link to="/admin/payments" className="flex items-center gap-3 bg-emerald-50 text-emerald-900 rounded-xl px-4 py-3 font-semibold">
            <FiCreditCard /> Payments
          </Link>
        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Payments & Transactions
            </h1>
            <p className="text-gray-500 mt-1">
              View booking payment records on Roamly.
            </p>
          </div>

          <button
            onClick={loadPayments}
            disabled={loading}
            className="flex items-center gap-2 bg-emerald-900 text-white px-4 py-3 rounded-xl hover:bg-emerald-800 disabled:opacity-50"
          >
            <FiRefreshCw />
            Refresh
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-7">
          <p className="text-sm text-amber-800">
            These are payment records stored in Firebase. Demo payments are not proof of real money collected.
          </p>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100">
            <p className="text-sm text-gray-500">Recorded Revenue</p>
            <h2 className="text-2xl font-bold text-emerald-800 mt-2">
              {formatAmount(revenue)}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100">
            <p className="text-sm text-gray-500">Paid Bookings</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">
              {totalPaid}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100">
            <p className="text-sm text-gray-500">Other Payment Statuses</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-2">
              {totalUnpaid}
            </h2>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 md:p-6">
            <h2 className="text-lg font-bold text-gray-900">
              All Payment Records
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Stay and experience booking records.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-4">Transaction ID</th>
                  <th className="px-5 py-4">Guest</th>
                  <th className="px-5 py-4">Booking</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-12 text-gray-500">
                      Loading payment records...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-12 text-gray-500">
                      No payment records found.
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={`${payment.type}-${payment.id}`} className="border-t border-gray-100">
                      <td className="px-5 py-4 text-sm font-semibold">
                        {payment.id.slice(0, 10)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        <p>{payment.guest}</p>
                        <p className="text-xs text-gray-400">{payment.email}</p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {payment.booking}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold">
                        {formatAmount(payment.amount)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {payment.method}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {payment.type}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          payment.status.toLowerCase() === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {payment.status}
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

export default AdminPayments
