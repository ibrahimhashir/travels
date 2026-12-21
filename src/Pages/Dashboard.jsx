/* eslint-disable react-hooks/static-components */

import { useState, useEffect, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiHome,
  FiCalendar,
  FiHeart,
  FiUser,
  FiLogOut,
  FiMapPin,
  FiCreditCard,
  FiCompass,
  FiArrowUpRight,
  FiSearch,
  FiChevronRight,
  FiGlobe,
  FiClock,
  FiUsers,
  FiTrash2,
} from 'react-icons/fi'

import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'
import { SavedPropertiesContext } from '../context/SavedPropertiesContext'

const Dashboard = () => {
  const navigate = useNavigate()

  const { savedProperties, toggleSave } = useContext(SavedPropertiesContext)

  const [activeSection, setActiveSection] = useState('Overview')
  const [user, setUser] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [bookings, setBookings] = useState([])
  const [bookingsLoading, setBookingsLoading] = useState(true)

  // Booking cancellation states
  const [bookingToCancel, setBookingToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelMessage, setCancelMessage] = useState('')

  // Saved property removal states
  const [propertyToRemove, setPropertyToRemove] = useState(null)
  const [removingProperty, setRemovingProperty] = useState(false)

  useEffect(() => {
    let isMounted = true

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        if (isMounted) {
          setUser(null)
          setBookings([])
          setCheckingAuth(false)
          setBookingsLoading(false)
        }

        navigate('/login', { replace: true })
        return
      }

      if (isMounted) {
        setUser(currentUser)
        setBookingsLoading(true)
      }

      try {
        const [experienceSnapshot, staySnapshot] = await Promise.all([
          getDocs(
            collection(db, 'users', currentUser.uid, 'experienceBookings')
          ),
          getDocs(
            collection(db, 'users', currentUser.uid, 'stayBookings')
          ),
        ])

        const experienceBookings = experienceSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          bookingType: 'experience',
        }))

        const stayBookings = staySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          bookingType: 'stay',
        }))

        const allBookings = [...stayBookings, ...experienceBookings]

        allBookings.sort((a, b) => {
          const dateA = getTimestampDate(a.bookedAt) || new Date(0)
          const dateB = getTimestampDate(b.bookedAt) || new Date(0)
          return dateB - dateA
        })

        if (isMounted) {
          setBookings(allBookings)
        }
      } catch (error) {
        console.error('Error loading bookings:', error)

        if (isMounted) setBookings([])
      } finally {
        if (isMounted) {
          setBookingsLoading(false)
          setCheckingAuth(false)
        }
      }
    })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [navigate])

  // Convert Firestore timestamps or JavaScript dates
  function getTimestampDate(timestamp) {
    if (!timestamp) return null

    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate()
    }

    if (timestamp instanceof Date) {
      return timestamp
    }

    if (typeof timestamp === 'string' || typeof timestamp === 'number') {
      const date = new Date(timestamp)
      return Number.isNaN(date.getTime()) ? null : date
    }

    return null
  }

  const formatDate = (timestamp) => {
    const date = getTimestampDate(timestamp)

    if (!date) return 'Date unavailable'

    return date.toLocaleDateString('en-NG', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatTime = (timestamp) => {
    const date = getTimestampDate(timestamp)

    if (!date) return 'Time unavailable'

    return date.toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  }

  const firstName = user?.displayName?.split(' ')[0] || 'Traveler'
  const initial = user?.displayName?.charAt(0)?.toUpperCase() || 'U'

  // Include all payment records, not just Paid transactions
  const paymentRecords = bookings.filter(
    (booking) =>
      Boolean(booking.paymentStatus) ||
      Boolean(booking.paymentReference) ||
      Boolean(booking.paymentAttemptedAt) ||
      Boolean(booking.paidAt)
  )

  const formatPrice = (price) => {
    if (price === undefined || price === null || price === '') {
      return 'Price unavailable'
    }

    if (typeof price === 'number') {
      return `₦${price.toLocaleString('en-NG')}`
    }

    return price
  }

  const getPaymentStatusStyle = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'paid':
        return 'bg-emerald-50 text-emerald-800'

      case 'failed':
        return 'bg-red-50 text-red-700'

      case 'pending':
      case 'pending verification':
        return 'bg-amber-50 text-amber-800'

      default:
        return 'bg-gray-100 text-gray-600'
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout error:', error)
      alert('Unable to log out. Please try again.')
    }
  }

  // Cancel booking
  const handleCancelBooking = async () => {
    if (!bookingToCancel || !user || cancelling) return

    setCancelling(true)
    setCancelMessage('')

    try {
      const collectionName =
        bookingToCancel.bookingType === 'stay'
          ? 'stayBookings'
          : 'experienceBookings'

      const bookingRef = doc(
        db,
        'users',
        user.uid,
        collectionName,
        bookingToCancel.id
      )

      await updateDoc(bookingRef, {
        status: 'Cancelled',
        cancelledAt: serverTimestamp(),
      })

      setBookings((prevBookings) =>
        prevBookings.filter((item) => item.id !== bookingToCancel.id)
      )

      setBookings((previousBookings) =>
        previousBookings.map((booking) =>
          booking.id === bookingToCancel.id &&
          booking.bookingType === bookingToCancel.bookingType
            ? {
                ...booking,
                status: 'Cancelled',
              }
            : booking
        )
      )

      setCancelMessage(
        'Your booking has been cancelled successfully.'
      )

      setBookingToCancel(null)
    } catch (error) {
      console.error('Booking cancellation error:', error)

      setCancelMessage(
        'Unable to cancel this booking. Please try again.'
      )

      setBookingToCancel(null)
    } finally {
      setCancelling(false)
    }
  }

  // Remove saved property
  const handleRemoveSavedProperty = async () => {
    if (!propertyToRemove || removingProperty) return

    setRemovingProperty(true)

    try {
      await toggleSave(propertyToRemove)
      setPropertyToRemove(null)
    } finally {
      setRemovingProperty(false)
    }
  }

  const menuItems = [
    { name: 'Overview', icon: <FiHome /> },
    { name: 'My Bookings', icon: <FiCalendar /> },
    { name: 'Saved Properties', icon: <FiHeart /> },
    { name: 'My Profile', icon: <FiUser /> },
    { name: 'Payment History', icon: <FiCreditCard /> },
  ]

  const SectionHeading = ({ title, description }) => (
    <div className="mb-8">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
        {title}
      </h1>
      <p className="text-gray-500 mt-2">{description}</p>
    </div>
  )

  const EmptyState = ({ icon, title, description }) => (
    <div className="py-12 text-center">
      <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-2xl mx-auto mb-5">
        {icon}
      </div>

      <h3 className="font-bold text-gray-800">{title}</h3>

      <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
        {description}
      </p>
    </div>
  )

  const BookingCard = ({ booking }) => {
    const isStay = booking.bookingType === 'stay'
    const bookingName = isStay ? booking.propertyName : booking.title
    const isCancelled =
      (booking.status || '').toLowerCase() === 'cancelled'

    return (
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <img
          src={booking.image}
          alt={bookingName || 'Roamly booking'}
          className="h-48 w-full object-cover"
        />

        <div className="p-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              {isStay ? 'Stay Reservation' : 'Experience'}
            </span>

            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full ${
                isCancelled
                  ? 'bg-red-50 text-red-700'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {booking.status || 'Booked'}
            </span>
          </div>

          <h3 className="mt-3 text-lg font-bold text-gray-900">
            {bookingName || 'Untitled booking'}
          </h3>

          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            <FiMapPin className="text-emerald-700 shrink-0" />
            {booking.location || 'Location unavailable'}
          </p>

          {isStay ? (
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
              <p className="text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  Check-in:
                </span>{' '}
                {booking.checkIn || 'Not provided'}
              </p>

              <p className="text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  Check-out:
                </span>{' '}
                {booking.checkOut || 'Not provided'}
              </p>

              <p className="flex items-center gap-2 text-sm text-gray-600">
                <FiUsers className="text-emerald-700" />
                {booking.guests}{' '}
                {Number(booking.guests) === 1 ? 'Guest' : 'Guests'}
              </p>

              <p className="text-sm text-gray-600">
                <span className="font-semibold text-gray-800">
                  Duration:
                </span>{' '}
                {booking.nights || 0}{' '}
                {Number(booking.nights) === 1 ? 'night' : 'nights'}
              </p>

              <div className="border-t border-gray-100 pt-3 mt-3">
                <p className="text-xs text-gray-400">
                  Total reservation price
                </p>
                <p className="mt-1 text-xl font-bold text-emerald-900">
                  {formatPrice(booking.totalPrice)}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <FiClock className="text-emerald-700" />
                {booking.duration || 'Duration unavailable'}
              </p>

              <p className="mt-4 text-xl font-bold text-emerald-900">
                {formatPrice(booking.price)}
              </p>
            </div>
          )}

          {/* Cancel booking icon */}
          <div className="mt-auto border-t border-gray-100 pt-4 flex justify-end">
            <button
              onClick={() => {
                setCancelMessage('')
                setBookingToCancel(booking)
              }}
              disabled={isCancelled}
              title={isCancelled ? 'Booking cancelled' : 'Cancel booking'}
              aria-label={isCancelled ? 'Booking cancelled' : 'Cancel booking'}
              className="flex items-center justify-center rounded-xl bg-red-50 p-3 text-red-600 hover:bg-red-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  // My Bookings
  const bookingsSection = (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
      <SectionHeading
        title="My Bookings"
        description="View and manage your stay reservations and booked experiences."
      />

      {cancelMessage && (
        <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-sm font-medium text-emerald-800">
          {cancelMessage}
        </div>
      )}

      {bookingsLoading ? (
        <p className="py-12 text-center text-emerald-800 font-semibold">
          Loading your bookings...
        </p>
      ) : bookings.length === 0 ? (
        <>
          <EmptyState
            icon={<FiCalendar />}
            title="No bookings yet"
            description="Your stay reservations and booked experiences will appear here. Start exploring Roamly to plan your next adventure."
          />

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/stays"
              className="inline-flex items-center justify-center gap-2 bg-emerald-800 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-900 transition"
            >
              Explore Stays <FiArrowUpRight />
            </Link>

            <Link
              to="/experiences"
              className="inline-flex items-center justify-center gap-2 border border-emerald-800 text-emerald-800 px-6 py-3 rounded-xl font-semibold hover:bg-emerald-50 transition"
            >
              Explore Experiences <FiArrowUpRight />
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 mb-6">
            <span className="rounded-full bg-emerald-50 text-emerald-800 px-4 py-2 text-sm font-semibold">
              {bookings.filter((booking) => booking.bookingType === 'stay').length}{' '}
              Stay Reservations
            </span>

            <span className="rounded-full bg-blue-50 text-blue-800 px-4 py-2 text-sm font-semibold">
              {bookings.filter((booking) => booking.bookingType === 'experience').length}{' '}
              Experiences
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {bookings.map((booking) => (
              <BookingCard
                key={`${booking.bookingType}-${booking.id}`}
                booking={booking}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )

  // Saved Properties
  const savedSection = (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
      <SectionHeading
        title="Saved Properties"
        description="All the stays you've saved for future trips."
      />

      {savedProperties.length === 0 ? (
        <>
          <EmptyState
            icon={<FiHeart />}
            title="No saved properties yet"
            description="Found a place you love? Save it while exploring Roamly and find it here later."
          />

          <div className="text-center">
            <Link
              to="/stays"
              className="inline-flex items-center gap-2 bg-emerald-800 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-900 transition"
            >
              Discover Properties <FiArrowUpRight />
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mb-6 text-sm font-semibold text-emerald-800">
            {savedProperties.length}{' '}
            {savedProperties.length === 1 ? 'property' : 'properties'} saved
          </p>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedProperties.map((property) => (
              <div
                key={property.savedId}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={
                      property.image ||
                      property.images?.[0] ||
                      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200'
                    }
                    alt={property.name}
                    className="h-52 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => setPropertyToRemove(property)}
                    aria-label="Remove saved property"
                    title="Remove from saved properties"
                    className="absolute right-4 top-4 rounded-full bg-white p-3 text-red-500 shadow-md transition hover:bg-red-50"
                  >
                    <FiTrash2 size={20} />
                  </button>
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900">
                    {property.name}
                  </h3>

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <FiMapPin className="shrink-0 text-emerald-700" />
                    {property.location || 'Location unavailable'}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
                    <p className="font-bold text-emerald-900">
                      {formatPrice(property.price)}
                      <span className="text-xs font-normal text-gray-500">
                        {' '}/ night
                      </span>
                    </p>

                    <Link
                      to={`/stays/${property.id}`}
                      className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )

  // My Profile
  const profileSection = (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
      <SectionHeading
        title="My Profile"
        description="View your personal information and manage your account."
      />

      <div className="max-w-2xl">
        <div className="bg-emerald-50 rounded-2xl p-6 flex items-center gap-5 mb-8">
          <div className="w-20 h-20 rounded-full bg-emerald-800 text-white flex items-center justify-center text-3xl font-bold">
            {initial}
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {user?.displayName || 'Traveler'}
            </h2>

            <p className="text-emerald-800 text-sm mt-1">
              Roamly Traveler
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border-b border-gray-100 pb-5">
            <p className="text-sm text-gray-400 mb-2">Full Name</p>
            <p className="font-semibold text-gray-800">
              {user?.displayName || 'Not provided'}
            </p>
          </div>

          <div className="border-b border-gray-100 pb-5">
            <p className="text-sm text-gray-400 mb-2">Email Address</p>
            <p className="font-semibold text-gray-800">
              {user?.email || 'Not provided'}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="mt-8 inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition"
        >
          <FiLogOut />
          Logout
        </button>
      </div>
    </div>
  )

  // Payment History
  const paymentsSection = (
    <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-sm">
      <SectionHeading
        title="Payment History"
        description="Keep track of your payments and booking transactions."
      />

      {bookingsLoading ? (
        <p className="py-12 text-center text-emerald-800 font-semibold">
          Loading payment records...
        </p>
      ) : paymentRecords.length === 0 ? (
        <EmptyState
          icon={<FiCreditCard />}
          title="No payment records yet"
          description="Your transactions will appear here when you make a payment."
        />
      ) : (
        <div className="space-y-4">
          {paymentRecords.map((payment) => {
            const paymentTimestamp =
              payment.paidAt ||
              payment.paymentAttemptedAt ||
              payment.bookedAt

            return (
              <div
                key={payment.id}
                className="border border-gray-100 rounded-2xl p-5 hover:shadow-sm transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-xl">
                      <FiCreditCard />
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900">
                        {payment.propertyName || payment.title || 'Booking Payment'}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {payment.paymentMethod || 'Payment method unavailable'}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xl font-bold text-emerald-900">
                      {formatPrice(payment.totalPrice ?? payment.price)}
                    </p>

                    <span
                      className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getPaymentStatusStyle(payment.paymentStatus)}`}
                    >
                      {payment.paymentStatus || 'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-100 mt-5 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Transaction reference</p>
                    <p className="font-medium text-gray-700 break-all">
                      {payment.paymentReference || 'Not available'}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-400">Payment date</p>
                    <p className="font-medium text-gray-700">
                      {formatDate(paymentTimestamp)}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-400">Payment time</p>
                    <p className="font-medium text-gray-700 flex items-center gap-2">
                      <FiClock className="text-emerald-700" />
                      {formatTime(paymentTimestamp)}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-400">Booking type</p>
                    <p className="font-medium text-gray-700">
                      {payment.bookingType === 'stay'
                        ? 'Stay Reservation'
                        : 'Experience'}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6 bg-amber-50 border border-amber-100 rounded-xl p-4">
        <p className="text-sm text-amber-800">
          Payment records show the timestamps saved by Roamly. A Pending status means payment verification is still outstanding.
        </p>
      </div>
    </div>
  )

  // Dashboard Overview
  const overviewSection = (
    <div className="space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-emerald-800 to-emerald-700 rounded-3xl p-7 md:p-10 text-white">
        <div className="relative z-10 max-w-xl">
          <p className="text-emerald-200 text-sm font-semibold tracking-widest uppercase mb-4">
            Your travel space
          </p>

          <h1 className="text-3xl md:text-4xl font-bold leading-tight">
            Welcome back, {firstName}!
          </h1>

          <p className="text-emerald-100 mt-4 leading-relaxed">
            Your next adventure starts here. Discover amazing stays,
            manage your bookings and make every journey memorable.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-7 bg-white text-emerald-900 px-6 py-3 rounded-xl font-bold hover:bg-emerald-50 transition"
          >
            Explore Stays <FiArrowUpRight />
          </Link>
        </div>

        <div className="absolute -right-12 -bottom-20 w-72 h-72 rounded-full border-[35px] border-white/10" />
        <div className="absolute right-20 -top-20 w-48 h-48 rounded-full border-[25px] border-white/10" />

        <FiGlobe className="absolute right-10 bottom-8 text-white/10 text-8xl hidden md:block" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-800 rounded-xl flex items-center justify-center text-xl">
              <FiCalendar />
            </div>
            <span className="text-xs text-gray-400 font-medium">YOUR ACTIVITY</span>
          </div>

          <p className="text-3xl font-bold text-gray-900 mt-6">
            {bookingsLoading ? '...' : bookings.length}
          </p>
          <p className="text-gray-500 text-sm mt-1">Total Bookings</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center text-xl">
              <FiHeart />
            </div>
            <span className="text-xs text-gray-400 font-medium">YOUR COLLECTION</span>
          </div>

          <p className="text-3xl font-bold text-gray-900 mt-6">
            {savedProperties.length}
          </p>
          <p className="text-gray-500 text-sm mt-1">Saved Properties</p>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center text-xl">
              <FiCreditCard />
            </div>
            <span className="text-xs text-gray-400 font-medium">YOUR TRANSACTIONS</span>
          </div>

          <p className="text-3xl font-bold text-gray-900 mt-6">
            {bookingsLoading ? '...' : paymentRecords.length}
          </p>
          <p className="text-gray-500 text-sm mt-1">Payment History</p>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm">
        <div className="flex justify-between items-center gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Your Recent Bookings</h2>
            <p className="text-sm text-gray-500 mt-1">
              Your stay reservations and experiences in one place.
            </p>
          </div>

          <button
            onClick={() => setActiveSection('My Bookings')}
            className="text-sm font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 shrink-0"
          >
            View all <FiChevronRight />
          </button>
        </div>

        <div className="bg-gray-50 rounded-2xl p-4">
          {bookingsLoading ? (
            <p className="py-8 text-center text-gray-500">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={<FiMapPin />}
              title="Your next adventure awaits"
              description="You don't have any bookings yet. Explore Roamly and plan your next trip."
            />
          ) : (
            <div className="space-y-4">
              {bookings.slice(0, 3).map((booking) => {
                const isStay = booking.bookingType === 'stay'

                return (
                  <div
                    key={`${booking.bookingType}-${booking.id}`}
                    className="flex items-center gap-4 rounded-xl bg-white p-4"
                  >
                    <img
                      src={booking.image}
                      alt={isStay ? booking.propertyName : booking.title}
                      className="h-16 w-16 rounded-xl object-cover shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900 truncate">
                          {isStay ? booking.propertyName : booking.title}
                        </h3>

                        <span className="rounded-full bg-emerald-50 text-emerald-800 px-2 py-1 text-xs font-semibold">
                          {isStay ? 'Stay' : 'Experience'}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-gray-500 truncate">
                        {booking.location}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-emerald-800">
                        {formatPrice(isStay ? booking.totalPrice : booking.price)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="relative overflow-hidden bg-emerald-50 rounded-3xl p-7 md:p-9 flex flex-col md:flex-row justify-between items-center gap-7">
        <div className="max-w-lg">
          <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm mb-3">
            <FiCompass />
            EXPLORE ROAMLY
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Somewhere new is waiting for you.
          </h2>

          <p className="text-gray-600 mt-3 leading-relaxed">
            Discover comfortable stays, explore new destinations
            and find the perfect place for your next adventure.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-6 bg-emerald-800 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-900 transition"
          >
            Start Exploring <FiArrowUpRight />
          </Link>
        </div>

        <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-white flex items-center justify-center text-emerald-800 shrink-0">
          <FiCompass className="text-6xl md:text-7xl" />
        </div>
      </div>
    </div>
  )

  const sectionContent = {
    Overview: overviewSection,
    'My Bookings': bookingsSection,
    'Saved Properties': savedSection,
    'My Profile': profileSection,
    'Payment History': paymentsSection,
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f7f9f8]">
        <p className="text-emerald-800 font-semibold">
          Loading your dashboard...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f9f8]">

      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-100 z-40 hidden md:flex flex-col">
        <div className="px-7 py-8 border-b border-gray-100">
          <Link to="/" className="text-3xl font-extrabold text-emerald-800">
            roamly.
          </Link>
          <p className="text-xs text-gray-400 mt-2 tracking-wide">
            YOUR TRAVEL COMPANION
          </p>
        </div>

        <div className="px-5 py-8 flex-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-5 px-3">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveSection(item.name)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition text-left ${
                  activeSection === item.name
                    ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/10'
                    : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-sm font-semibold">{item.name}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-5 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-5 px-2">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-gray-800 text-sm truncate">
                {user?.displayName || 'Traveler'}
              </p>
              <p className="text-xs text-gray-400">Traveler account</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 text-red-600 font-semibold text-sm hover:bg-red-50 rounded-xl transition"
          >
            <FiLogOut />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="md:ml-64 min-h-screen">
        <nav className="bg-white border-b border-gray-100 px-5 md:px-8 py-5 flex justify-between items-center sticky top-0 z-30">
          <div>
            <Link to="/" className="text-2xl font-extrabold text-emerald-800 md:hidden">
              roamly.
            </Link>
            <p className="hidden md:block text-sm text-gray-500">
              Welcome to your personal travel dashboard
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-emerald-800 transition"
            >
              <FiSearch />
              Explore Stays
            </Link>

            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              {initial}
            </div>
          </div>
        </nav>

        {/* Mobile Navigation */}
        <div className="md:hidden bg-white border-b border-gray-100 px-4 py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {menuItems.map((item) => (
              <button
                key={item.name}
                onClick={() => setActiveSection(item.name)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  activeSection === item.name
                    ? 'bg-emerald-800 text-white'
                    : 'bg-gray-50 text-gray-600'
                }`}
              >
                {item.icon}
                {item.name}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 md:py-10">
          {activeSection !== 'Overview' && (
            <div className="mb-7 flex items-center gap-2 text-sm text-gray-400">
              <button
                onClick={() => setActiveSection('Overview')}
                className="hover:text-emerald-800 transition"
              >
                Dashboard
              </button>

              <FiChevronRight />

              <span className="text-emerald-800 font-semibold">
                {activeSection}
              </span>
            </div>
          )}

          {sectionContent[activeSection]}
        </div>
      </main>

      {/* Booking Cancellation Confirmation Dialog */}
      {bookingToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <FiTrash2 className="text-2xl" />
            </div>

            <h2
              id="cancel-booking-title"
              className="text-xl font-bold text-gray-900 text-center"
            >
              Cancel this booking?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-gray-500 text-center">
              Are you sure you want to cancel this booking?
              This action will update your booking status.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setBookingToCancel(null)}
                disabled={cancelling}
                className="flex-1 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
              >
                No, Keep Booking
              </button>

              <button
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="flex-1 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 transition disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Saved Property Removal Confirmation Dialog */}
      {propertyToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="remove-property-title"
            className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <FiTrash2 className="text-2xl" />
            </div>

            <h2
              id="remove-property-title"
              className="text-xl font-bold text-gray-900 text-center"
            >
              Remove this property?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-gray-500 text-center">
              Are you sure you want to remove this property from your saved list?
              You can always save it again later.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setPropertyToRemove(null)}
                disabled={removingProperty}
                className="flex-1 rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
              >
                No, Keep Property
              </button>

              <button
                onClick={handleRemoveSavedProperty}
                disabled={removingProperty}
                className="flex-1 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 transition disabled:opacity-50"
              >
                {removingProperty ? 'Removing...' : 'Yes, Remove Property'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
