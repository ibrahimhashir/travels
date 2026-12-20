
import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiCalendar,
  FiMapPin,
  FiArrowRight,
  FiRefreshCw,
} from 'react-icons/fi'

import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

function PaymentSuccess() {
  const location = useLocation()
  const navigate = useNavigate()

  const bookingId =
    location.state?.bookingId ||
    new URLSearchParams(location.search).get('bookingId')

  const [booking, setBooking] = useState(
    location.state?.stayBooking || null
  )

  const [paymentStatus, setPaymentStatus] = useState('Pending')
  const [paymentReference, setPaymentReference] = useState(
    location.state?.paymentReference || ''
  )
  const [loading, setLoading] = useState(true)

  // Fetch the latest booking and payment status from Firestore.
  useEffect(() => {
    if (!bookingId) {
      setPaymentStatus('Pending')
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setLoading(false)
        return
      }

      try {
        const bookingRef = doc(
          db,
          'users',
          currentUser.uid,
          'stayBookings',
          bookingId
        )

        const bookingSnapshot = await getDoc(bookingRef)

        if (!bookingSnapshot.exists()) {
          setLoading(false)
          return
        }

        const bookingData = bookingSnapshot.data()

        setBooking(bookingData)
        setPaymentReference(bookingData.paymentReference || '')

        if (bookingData.paymentStatus === 'Paid') {
          setPaymentStatus('Paid')
        } else if (bookingData.paymentStatus === 'Failed') {
          setPaymentStatus('Failed')
        } else {
          setPaymentStatus('Pending')
        }

      } catch (error) {
        console.error('Unable to load booking:', error)
        setPaymentStatus('Pending')
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [bookingId])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fafaf9]">
        <div className="w-12 h-12 border-4 border-emerald-900 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500">
          Checking your booking...
        </p>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5">
        <h1 className="text-2xl font-bold mb-4">
          No booking information found
        </h1>

        <p className="text-gray-500 mb-6 text-center">
          Please visit your dashboard to check your booking.
        </p>

        <button
          onClick={() => navigate('/dashboard')}
          className="bg-emerald-900 text-white px-6 py-3 rounded-xl"
        >
          Go to dashboard
        </button>
      </div>
    )
  }

  const result = {
    Paid: {
      label: 'PAYMENT SUCCESSFUL',
      title: 'Your booking is confirmed!',
      message:
        'Thank you for choosing Roamly. Your payment has been verified successfully.',
      icon: <FiCheckCircle className="text-emerald-700 text-5xl" />,
      iconBg: 'bg-emerald-100',
      labelColor: 'text-emerald-700',
      statusColor: 'text-emerald-700',
      button: 'Go to my dashboard',
    },

    Pending: {
      label: 'PAYMENT PENDING',
      title: 'Your payment is being verified.',
      message:
        'Your payment has not yet been confirmed. Please allow us some time to complete verification. Your booking is not yet confirmed.',
      icon: <FiClock className="text-amber-600 text-5xl" />,
      iconBg: 'bg-amber-100',
      labelColor: 'text-amber-700',
      statusColor: 'text-amber-700',
      button: 'Go to my dashboard',
    },

    Failed: {
      label: 'PAYMENT FAILED',
      title: 'Your payment was unsuccessful.',
      message:
        'We could not verify your payment. You can try again.',
      icon: <FiXCircle className="text-red-600 text-5xl" />,
      iconBg: 'bg-red-100',
      labelColor: 'text-red-700',
      statusColor: 'text-red-700',
      button: 'Try payment again',
    },
  }

  const currentResult = result[paymentStatus] || result.Pending

  const handleAction = () => {
    if (paymentStatus === 'Failed') {
      navigate('/payment', {
        state: {
          stayBooking: booking,
          bookingId,
        },
      })
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex items-center justify-center px-5 py-12">

      <div className="bg-white max-w-xl w-full rounded-3xl shadow-sm border p-8 text-center">

        <div
          className={`w-20 h-20 ${currentResult.iconBg} rounded-full flex items-center justify-center mx-auto mb-6`}
        >
          {currentResult.icon}
        </div>

        <p className={`${currentResult.labelColor} font-semibold mb-2`}>
          {currentResult.label}
        </p>

        <h1 className="text-3xl font-bold mb-3">
          {currentResult.title}
        </h1>

        <p className="text-gray-500 mb-8">
          {currentResult.message}
        </p>

        <div className="text-left bg-gray-50 rounded-2xl p-5 mb-6">

          <div className="flex gap-4 items-center mb-5">
            <img
              src={booking.image}
              alt={booking.propertyName}
              className="w-20 h-20 object-cover rounded-xl"
            />

            <div>
              <h2 className="font-bold">
                {booking.propertyName}
              </h2>

              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                <FiMapPin />
                {booking.location}
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm">

            <p>
              <FiCalendar className="inline mr-2" />
              Check-in: {booking.checkIn}
            </p>

            <p>
              <FiCalendar className="inline mr-2" />
              Check-out: {booking.checkOut}
            </p>

            <div className="flex justify-between border-t pt-4 mt-4">
              <span className="text-gray-500">
                Total amount
              </span>

              <strong className="text-emerald-900 text-lg">
                ₦{Number(booking.totalPrice || 0).toLocaleString('en-NG')}
              </strong>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">
                Payment status
              </span>

              <strong className={currentResult.statusColor}>
                {paymentStatus}
              </strong>
            </div>

            {paymentReference && (
              <div className="border-t pt-3">
                <p className="text-gray-500">
                  Transaction reference
                </p>

                <p className="font-medium break-all">
                  {paymentReference}
                </p>
              </div>
            )}

          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
          <p className="text-sm text-amber-800">
            Paystack Test Mode is enabled. No real money is charged.
          </p>
        </div>

        <button
          onClick={handleAction}
          className="w-full bg-emerald-900 hover:bg-emerald-800 text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-2"
        >
          {paymentStatus === 'Failed' ? (
            <FiRefreshCw />
          ) : (
            <FiArrowRight />
          )}

          {currentResult.button}
        </button>

      </div>
    </div>
  )
}

export default PaymentSuccess
