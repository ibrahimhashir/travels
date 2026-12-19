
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
  FiStar,
  FiUsers,
  FiHeart,
  FiCheck,
} from 'react-icons/fi'

import { onAuthStateChanged } from 'firebase/auth'
import {
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore'

import properties from '../Data/Properties.jsx'
import { auth, db } from '../firebase/config'

const fallbackImage =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=75'

const getToday = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Save a stay reservation to Firestore
const saveStayBooking = async (user, reservation) => {
  const bookingsRef = collection(
    db,
    'users',
    user.uid,
    'stayBookings'
  )

  await addDoc(bookingsRef, {
    ...reservation,
    bookedAt: serverTimestamp(),
    status: 'Booked',
  })
}

const PropertyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [bookingLoading, setBookingLoading] = useState(false)

  const processedBooking = useRef(false)

  // Get properties added by hosts from localStorage
  const hostProperties =
    JSON.parse(localStorage.getItem('hostProperties')) || []

  // Combine original properties with host properties
  const allProperties = [...properties, ...hostProperties]

  // Find the selected property
  const foundProperty = allProperties.find(
    (item) => String(item.id) === String(id)
  )

  // Set default values for properties added by hosts
  const property = foundProperty
    ? {
        ...foundProperty,
        price: Number(foundProperty.price) || 0,
        rating: foundProperty.rating || 'New',
        maxGuests: Number(foundProperty.maxGuests) || 4,
        bedrooms: foundProperty.bedrooms ?? 0,
        beds: foundProperty.beds ?? 0,
        bathrooms: foundProperty.bathrooms ?? 0,
        amenities: Array.isArray(foundProperty.amenities)
          ? foundProperty.amenities
          : [],
        description:
          foundProperty.description || 'No description provided yet.',
      }
    : null

  // Complete a pending reservation after login or sign-up
  useEffect(() => {
    const pendingReservation = location.state?.stayBooking

    if (
      !pendingReservation ||
      Number(pendingReservation.propertyId) !== Number(id) ||
      processedBooking.current
    ) {
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser || processedBooking.current) return

      processedBooking.current = true
      setBookingLoading(true)

      try {
        await saveStayBooking(currentUser, pendingReservation)

        alert('Your stay has been added to My Bookings!')

        navigate('/dashboard', {
          replace: true,
          state: { bookingSuccess: true },
        })
      } catch (error) {
        console.error('Stay booking error:', error)
        alert('Unable to save your reservation. Please try again.')
        processedBooking.current = false
      } finally {
        setBookingLoading(false)
      }
    })

    return () => unsubscribe()
  }, [location.state, navigate, id])

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold mb-4">
          Property not found
        </h1>

        <Link to="/stays" className="text-emerald-700 font-semibold">
          Return to Stays
        </Link>
      </div>
    )
  }

  const galleryImages = [
    ...new Set(
      (Array.isArray(property.images) ? property.images : [])
        .filter(Boolean)
    ),
  ]

  if (property.image && !galleryImages.includes(property.image)) {
    galleryImages.unshift(property.image)
  }

  const imagesToShow = galleryImages.length
    ? galleryImages.slice(0, 3)
    : [fallbackImage]

  const handleImageError = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  const nights =
    checkIn && checkOut
      ? Math.round(
          (new Date(`${checkOut}T00:00:00`) -
            new Date(`${checkIn}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        )
      : 0

  const totalPrice = property.price * nights

  const handleBooking = async () => {
    if (!checkIn || !checkOut) {
      alert('Please select your check-in and check-out dates.')
      return
    }

    if (nights <= 0) {
      alert('Check-out must be after check-in.')
      return
    }

    const reservation = {
      propertyId: property.id,
      propertyName: property.name,
      location: property.location,
      image: imagesToShow[0],
      checkIn,
      checkOut,
      guests: Number(guests),
      nights,
      pricePerNight: property.price,
      totalPrice,
    }

    const currentUser = auth.currentUser

    // Send users who are not logged in to sign-up
    if (!currentUser) {
      navigate('/signup', {
        state: {
          from: location.pathname,
          stayBooking: reservation,
        },
      })

      return
    }

    try {
      setBookingLoading(true)

      await saveStayBooking(currentUser, reservation)

      alert('Your stay has been added to My Bookings!')

      navigate('/dashboard')
    } catch (error) {
      console.error('Stay booking error:', error)
      alert('Unable to save your reservation. Please try again.')
    } finally {
      setBookingLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white text-gray-800">

      {/* Navbar */}
      <nav className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <Link to="/" className="text-3xl font-extrabold text-emerald-800">
            roamly<span className="text-gray-800">.</span>
          </Link>

          <Link
            to="/stays"
            className="flex items-center gap-2 text-sm font-semibold hover:text-emerald-700"
          >
            <FiArrowLeft />
            Back to stays
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Property heading */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-7">

          <div>
            <h1 className="text-3xl md:text-4xl font-bold">
              {property.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <FiMapPin />
                {property.location}
              </span>

              <span className="flex items-center gap-1">
                <FiStar className="text-yellow-500" />
                {property.rating}
              </span>

              <span>{property.type}</span>
            </div>
          </div>

          <Link
            to="/signup"
            className="inline-flex items-center gap-2 border rounded-full px-5 py-3 text-sm font-semibold hover:bg-gray-50"
          >
            <FiHeart />
            Save
          </Link>

        </div>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl overflow-hidden mb-12">

          <div className="h-[350px] md:h-[430px] bg-gray-100">
            <img
              src={imagesToShow[0]}
              alt={property.name}
              onError={handleImageError}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">

            {imagesToShow.slice(1).map((image, index) => (
              <div
                key={`${property.id}-${index}`}
                className="h-[170px] md:h-[208px] bg-gray-100"
              >
                <img
                  src={image}
                  alt={`${property.name} ${index + 2}`}
                  onError={handleImageError}
                  loading="eager"
                  fetchPriority="auto"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}

            {imagesToShow.length === 1 && (
              <div className="col-span-2 h-[170px] md:h-[208px] bg-gray-100">
                <img
                  src={fallbackImage}
                  alt="Property interior"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          <div className="lg:col-span-2">

            <h2 className="text-2xl font-bold mb-3">
              About this property
            </h2>

            <p className="text-gray-600 leading-8">
              {property.description}
            </p>

            <div className="border-t border-b py-7 my-8">
              <h2 className="text-xl font-bold mb-5">
                Property information
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-sm">

                <div>
                  <FiUsers className="text-emerald-700 text-xl mb-2" />
                  <p className="font-bold">{property.maxGuests} Guests</p>
                </div>

                <div>
                  <p className="text-emerald-700 text-xl mb-2">🛏️</p>
                  <p className="font-bold">{property.bedrooms} Bedrooms</p>
                </div>

                <div>
                  <p className="text-emerald-700 text-xl mb-2">🛌</p>
                  <p className="font-bold">{property.beds} Beds</p>
                </div>

                <div>
                  <p className="text-emerald-700 text-xl mb-2">🚿</p>
                  <p className="font-bold">{property.bathrooms} Bathrooms</p>
                </div>

              </div>
            </div>

            {/* Amenities */}
            <h2 className="text-2xl font-bold mb-5">
              What this place offers
            </h2>

            <div className="grid grid-cols-2 gap-5 mb-10">
              {property.amenities.length > 0 ? (
                property.amenities.map((amenity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 text-gray-600"
                  >
                    <FiCheck className="text-emerald-700" />
                    {amenity}
                  </div>
                ))
              ) : (
                <p className="text-gray-500">
                  No amenities listed yet.
                </p>
              )}
            </div>

          </div>

          {/* Booking card */}
          <div>
            <div className="border border-gray-200 rounded-2xl p-7 shadow-lg sticky top-8">

              <p className="text-2xl font-bold mb-2">
                ₦{property.price.toLocaleString('en-NG')}
                <span className="text-sm font-normal text-gray-500">
                  {' '} / night
                </span>
              </p>

              <div className="flex items-center gap-2 text-sm mb-6">
                <FiStar className="text-yellow-500" />
                {property.rating}
              </div>

              <div className="grid grid-cols-2 border rounded-xl overflow-hidden mb-4">

                <div className="p-3 border-r">
                  <label className="block text-xs font-bold mb-2">
                    CHECK-IN
                  </label>

                  <input
                    type="date"
                    min={getToday()}
                    value={checkIn}
                    onChange={(event) => {
                      setCheckIn(event.target.value)

                      if (
                        checkOut &&
                        event.target.value >= checkOut
                      ) {
                        setCheckOut('')
                      }
                    }}
                    className="w-full text-sm outline-none"
                  />
                </div>

                <div className="p-3">
                  <label className="block text-xs font-bold mb-2">
                    CHECK-OUT
                  </label>

                  <input
                    type="date"
                    min={checkIn || getToday()}
                    value={checkOut}
                    onChange={(event) => setCheckOut(event.target.value)}
                    className="w-full text-sm outline-none"
                  />
                </div>

              </div>

              <label className="block text-xs font-bold mb-2">
                GUESTS
              </label>

              <select
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
                className="w-full border rounded-xl p-3 mb-5 outline-none"
              >
                {Array.from(
                  { length: property.maxGuests },
                  (_, index) => (
                    <option key={index} value={index + 1}>
                      {index + 1} {index === 0 ? 'Guest' : 'Guests'}
                    </option>
                  )
                )}
              </select>

              {nights > 0 && (
                <div className="rounded-xl bg-emerald-50 p-4 mb-5">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>
                      {nights} {nights === 1 ? 'night' : 'nights'}
                    </span>
                    <span>
                      ₦{totalPrice.toLocaleString('en-NG')}
                    </span>
                  </div>

                  <div className="flex justify-between mt-3 pt-3 border-t border-emerald-100 font-bold">
                    <span>Total</span>
                    <span className="text-emerald-900">
                      ₦{totalPrice.toLocaleString('en-NG')}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleBooking}
                disabled={bookingLoading}
                className="w-full bg-emerald-800 text-white py-4 rounded-xl font-bold hover:bg-emerald-900 transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {bookingLoading ? 'Saving Reservation...' : 'Reserve now'}
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                You won't be charged yet.
              </p>

            </div>
          </div>

        </div>
      </main>
    </div>
  )
}

export default PropertyDetails
