
import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiArrowLeft,
  FiCalendar,
  FiMapPin,
  FiUsers,
  FiShield,
  FiCheckCircle,
} from 'react-icons/fi'

import {
  collection,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

function Payment() {
  const location = useLocation()
  const navigate = useNavigate()

  const booking = location.state?.stayBooking
  const existingBookingId = location.state?.bookingId

  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!booking) {
      navigate('/stays', { replace: true })
    }
  }, [booking, navigate])

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-NG')

  const handlePayment = async () => {
    const currentUser = auth.currentUser

    if (!currentUser) {
      navigate('/login')
      return
    }

    if (!booking) {
      alert('Booking information is missing.')
      return
    }

    try {
      setProcessing(true)

      const paymentReference = `ROAMLY-DEMO-${Date.now()}`

      const bookingData = {
        ...booking,
        userId: currentUser.uid,
        userEmail: currentUser.email || '',
        status: 'Confirmed',
        paymentStatus: 'Paid',
        paymentMethod: 'Demo Payment',
        paymentReference,
        paidAt: serverTimestamp(),
      }

      let bookingId = existingBookingId

      if (bookingId) {
        await updateDoc(
          doc(
            db,
            'users',
            currentUser.uid,
            'stayBookings',
            bookingId
          ),
          bookingData
        )
      } else {
        const bookingRef = await addDoc(
          collection(
            db,
            'users',
            currentUser.uid,
            'stayBookings'
          ),
          {
            ...bookingData,
            bookedAt: serverTimestamp(),
          }
        )

        bookingId = bookingRef.id
      }

      navigate(
        `/payment-success?bookingId=${encodeURIComponent(bookingId)}`,
        {
          replace: true,
          state: {
            stayBooking: booking,
            paymentReference,
            bookingId,
            paymentMethod: 'Demo Payment',
            paymentStatus: 'Paid',
          },
        }
      )
    } catch (error) {
      console.error('Payment error:', error)
      alert('Unable to complete booking. Please try again.')
      setProcessing(false)
    }
  }

  if (!booking) return null

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={() => navigate(-1)}
          className="mb-8 flex items-center gap-2 text-gray-600 hover:text-black"
        >
          <FiArrowLeft />
          Back
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Complete your booking
          </h1>

          <p className="mt-2 text-gray-500">
            Review your booking details before continuing.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            {booking.image && (
              <img
                src={booking.image}
                alt={booking.propertyName || 'Property'}
                className="mb-5 h-48 w-full rounded-xl object-cover"
              />
            )}

            <h2 className="text-xl font-bold text-gray-900">
              {booking.propertyName || 'Your selected stay'}
            </h2>

            <div className="mt-4 space-y-4 text-sm text-gray-600">

              <p className="flex items-center gap-3">
                <FiMapPin className="text-orange-500" />
                {booking.location || 'Location not specified'}
              </p>

              <p className="flex items-center gap-3">
                <FiCalendar className="text-orange-500" />
                {booking.checkIn || 'N/A'} – {booking.checkOut || 'N/A'}
              </p>

              <p className="flex items-center gap-3">
                <FiUsers className="text-orange-500" />
                {booking.guests || 1} Guest(s)
              </p>

            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">

            <h2 className="text-xl font-bold text-gray-900">
              Payment summary
            </h2>

            <div className="mt-6 flex justify-between border-b pb-4 text-gray-600">
              <span>Total amount</span>
              <span className="font-semibold text-gray-900">
                ₦{formatPrice(booking.totalPrice)}
              </span>
            </div>

            <div className="mt-5 rounded-xl bg-blue-50 p-4">
              <div className="flex items-center gap-2 font-semibold text-blue-900">
                <FiShield />
                Demo payment
              </div>

              <p className="mt-2 text-sm text-blue-800">
                This is a simulated checkout for demonstration purposes.
                No real money will be deducted.
              </p>
            </div>

            <button
              onClick={handlePayment}
              disabled={processing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FiCheckCircle />
              {processing ? 'Processing...' : 'Complete Payment'}
            </button>

            <p className="mt-4 text-center text-xs text-gray-400">
              Demo checkout · No real transaction
            </p>

          </div>
        </div>
      </div>
    </div>
  )
}

export default Payment
