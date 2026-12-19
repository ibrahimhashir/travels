import React, { useEffect, useRef, useState } from 'react'
import {
  Link,
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import {
  FiArrowLeft,
  FiMapPin,
  FiClock,
  FiCheckCircle,
  FiCalendar,
} from 'react-icons/fi'
import { onAuthStateChanged } from 'firebase/auth'
import {
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import Navbar from '../Components/Navbar'
import { experiences } from './Experiences'
import { auth, db } from '../firebase/config'

// Save an experience booking to the signed-in user's Firestore account
const saveExperienceBooking = async (user, experience) => {
  const bookingRef = doc(
    db,
    'users',
    user.uid,
    'experienceBookings',
    String(experience.id)
  )

  await setDoc(bookingRef, {
    experienceId: experience.id,
    title: experience.title,
    location: experience.location,
    duration: experience.duration,
    price: experience.price,
    image: experience.image,
    bookedAt: serverTimestamp(),
    status: 'Booked',
  })
}

function ExperienceDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [bookingLoading, setBookingLoading] = useState(false)
  const processedBooking = useRef(false)

  const experience = experiences.find(
    (item) => item.id === Number(id)
  )

  // Complete a pending booking after login or sign-up
  useEffect(() => {
    const pendingBookingId = location.state?.bookExperienceId

    if (
      Number(pendingBookingId) !== experience?.id ||
      processedBooking.current
    ) {
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser || processedBooking.current) return

      processedBooking.current = true
      setBookingLoading(true)

      try {
        await saveExperienceBooking(currentUser, experience)

        navigate('/dashboard', {
          replace: true,
          state: { bookingSuccess: true },
        })
      } catch (error) {
        console.error('Booking error:', error)
        alert('Unable to save your booking. Please try again.')
        processedBooking.current = false
      } finally {
        setBookingLoading(false)
      }
    })

    return () => unsubscribe()
  }, [experience, location.state, navigate])

  const handleBooking = async () => {
    const currentUser = auth.currentUser

    // Send users who are not logged in to the sign-up page.
    // Existing users can choose Login there.
    if (!currentUser) {
      navigate('/signup', {
        state: {
          from: location.pathname,
          bookExperienceId: experience.id,
        },
      })
      return
    }

    try {
      setBookingLoading(true)

      await saveExperienceBooking(currentUser, experience)

      alert('Your experience has been added to My Bookings!')

      navigate('/dashboard')
    } catch (error) {
      console.error('Booking error:', error)
      alert('Unable to save your booking. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  if (!experience) {
    return (
      <>
        <Navbar />
        <section className="mx-auto max-w-4xl px-5 py-32 text-center">
          <h2 className="text-3xl font-bold">
            Experience not found
          </h2>
          <p className="mt-3 text-gray-500">
            Sorry, this experience is unavailable.
          </p>
          <Link
            to="/experiences"
            className="mt-6 inline-block rounded-xl bg-emerald-900 px-6 py-3 text-white"
          >
            Back to Experiences
          </Link>
        </section>
      </>
    )
  }

  const description = `Discover something special with ${experience.title} in ${experience.location}. Enjoy a memorable experience, explore the local atmosphere and create wonderful travel memories.`

  return (
    <>
      <Navbar />

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="mb-8 flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-emerald-800"
        >
          <FiArrowLeft />
          Back
        </button>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl">
            <img
              src={experience.image}
              alt={experience.title}
              className="h-[350px] w-full object-cover md:h-[500px]"
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Roamly Experiences
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              {experience.title}
            </h1>

            <p className="mt-4 flex items-center gap-2 text-gray-500">
              <FiMapPin className="text-emerald-700" />
              {experience.location}
            </p>

            <p className="mt-6 leading-7 text-gray-600">
              {description}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-gray-50 p-5">
                <FiClock className="text-xl text-emerald-800" />
                <p className="mt-3 text-sm text-gray-500">
                  Duration
                </p>
                <p className="mt-1 font-bold">
                  {experience.duration}
                </p>
              </div>

              <div className="rounded-2xl bg-gray-50 p-5">
                <FiCalendar className="text-xl text-emerald-800" />
                <p className="mt-3 text-sm text-gray-500">
                  Experience type
                </p>
                <p className="mt-1 font-bold">
                  Guided experience
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold">
                Experience highlights
              </h3>

              <div className="mt-4 space-y-3 text-sm text-gray-600">
                <p className="flex items-center gap-3">
                  <FiCheckCircle className="text-emerald-700" />
                  A memorable local experience
                </p>

                <p className="flex items-center gap-3">
                  <FiCheckCircle className="text-emerald-700" />
                  Opportunity to explore the destination
                </p>

                <p className="flex items-center gap-3">
                  <FiCheckCircle className="text-emerald-700" />
                  An enjoyable travel activity
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-gray-100 pt-7">
              <div>
                <p className="text-sm text-gray-500">
                  Price per person
                </p>

                <p className="mt-1 text-3xl font-extrabold text-emerald-900">
                  {experience.price}
                </p>
              </div>

              <button
                onClick={handleBooking}
                disabled={bookingLoading}
                className="rounded-xl bg-emerald-900 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingLoading ? 'Saving Booking...' : 'Book This Experience'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default ExperienceDetails
