
import { useEffect, useRef, useState } from 'react'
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
  FiCheck,
  FiHome,
  FiCalendar,
  FiShield,
} from 'react-icons/fi'

import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

import properties from '../Data/Properties.jsx'
import { auth, db } from '../firebase/config'

const fallbackImage =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85'

const extraImages = [
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85',
]

const getToday = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const formatPrice = (price) =>
  Number(price || 0).toLocaleString('en-NG')

const PropertyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)

  const [hostProperty, setHostProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [propertyError, setPropertyError] = useState('')

  const processedBooking = useRef(false)

  // Find existing static property
  const staticProperty = properties.find(
    (item) => String(item.id) === String(id)
  )

  // Fetch host property from Firestore
  useEffect(() => {
    const fetchHostProperty = async () => {
      try {
        setLoading(true)
        setPropertyError('')

        // Static properties already exist in the local data file
        if (staticProperty) {
          setHostProperty(null)
          return
        }

        const propertyRef = doc(db, 'properties', id)
        const propertySnapshot = await getDoc(propertyRef)

        if (propertySnapshot.exists()) {
          const data = propertySnapshot.data()

          // Only approved host properties are publicly accessible
          if (data.status === 'Approved') {
            setHostProperty({
              id: propertySnapshot.id,
              ...data,
            })
          } else {
            setHostProperty(null)
          }
        } else {
          setHostProperty(null)
        }
      } catch (error) {
        console.error('Error fetching property:', error)
        setPropertyError(
          'Unable to load this property. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchHostProperty()
  }, [id, staticProperty])

  // Combine static and Firestore property
  const foundProperty = staticProperty || hostProperty

  const property = foundProperty
    ? {
        ...foundProperty,
        price: Number(foundProperty.price) || 0,
        rating: foundProperty.rating || 'New',
        maxGuests: Math.max(
          1,
          Number(foundProperty.maxGuests) || 4
        ),
        bedrooms: foundProperty.bedrooms ?? 0,
        beds: foundProperty.beds ?? 0,
        bathrooms: foundProperty.bathrooms ?? 0,
        amenities: Array.isArray(foundProperty.amenities)
          ? foundProperty.amenities
          : [],
        description:
          foundProperty.description ||
          'Enjoy a comfortable and relaxing stay at this beautiful property.',
      }
    : null

  // Continue to payment after login or sign-up
  useEffect(() => {
    const pendingReservation = location.state?.stayBooking

    if (
      !pendingReservation ||
      String(pendingReservation.propertyId) !== String(id) ||
      processedBooking.current
    ) {
      return
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser || processedBooking.current) return

      processedBooking.current = true

      navigate('/payment', {
        replace: true,
        state: {
          stayBooking: pendingReservation,
        },
      })
    })

    return () => unsubscribe()
  }, [location.state, navigate, id])

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">
          Loading property details...
        </p>
      </div>
    )
  }

  // Property error
  if (propertyError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <FiHome className="text-emerald-800 text-5xl mb-5" />

        <h1 className="text-2xl font-bold mb-3">
          Something went wrong
        </h1>

        <p className="text-gray-500 mb-6">
          {propertyError}
        </p>

        <Link
          to="/stays"
          className="bg-emerald-900 text-white px-6 py-3 rounded-xl font-semibold"
        >
          Back to stays
        </Link>
      </div>
    )
  }

  // Property not found
  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <FiHome className="text-emerald-800 text-5xl mb-5" />

        <h1 className="text-3xl font-bold mb-3">
          Property not found
        </h1>

        <p className="text-gray-500 mb-6">
          Sorry, we couldn't find the property you are looking for.
        </p>

        <Link
          to="/stays"
          className="bg-emerald-900 text-white px-6 py-3 rounded-xl font-semibold"
        >
          Explore stays
        </Link>
      </div>
    )
  }

  // Prepare property images
  const galleryImages = [
    ...new Set([
      ...(Array.isArray(property.images) ? property.images : []),
      property.image,
    ].filter(Boolean)),
  ]

  const imagesToShow = [...galleryImages]

  while (imagesToShow.length < 3) {
    imagesToShow.push(
      extraImages[imagesToShow.length - galleryImages.length] ||
      fallbackImage
    )
  }

  const handleImageError = (event) => {
    if (!event.currentTarget.src.includes('photo-1600607687939')) {
      event.currentTarget.src = fallbackImage
    }
  }

  // Calculate booking price
  const nights =
    checkIn && checkOut
      ? Math.round(
          (new Date(`${checkOut}T00:00:00`) -
            new Date(`${checkIn}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        )
      : 0

  const totalPrice = property.price * nights

  // Continue to payment
  const handleBooking = () => {
    if (!checkIn || !checkOut) {
      alert('Please select your check-in and check-out dates.')
      return
    }

    if (nights <= 0) {
      alert('Check-out must be after check-in.')
      return
    }

    if (guests > property.maxGuests || guests < 1) {
      alert('Please select a valid number of guests.')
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

    // If guest is not logged in, send them to sign-up
    if (!currentUser) {
      navigate('/signup', {
        state: {
          from: location.pathname,
          stayBooking: reservation,
        },
      })

      return
    }

    // If logged in, continue to payment
    navigate('/payment', {
      state: {
        stayBooking: reservation,
      },
    })
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-gray-800">

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex justify-between items-center">

          <Link
            to="/"
            className="text-3xl font-extrabold tracking-tight text-emerald-900"
          >
            roamly<span className="text-amber-500">.</span>
          </Link>

          <Link
            to="/stays"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-emerald-800 transition"
          >
            <FiArrowLeft />
            Back to stays
          </Link>

        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-5 md:px-8 py-8 md:py-12">

        {/* Property heading */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-5 mb-7">

          <div>
            <p className="text-sm font-semibold text-emerald-800 mb-3">
              ROAMLY / STAYS / PROPERTY
            </p>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900">
              {property.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">

              <span className="flex items-center gap-2">
                <FiMapPin className="text-emerald-800" />
                {property.location}
              </span>

              <span className="flex items-center gap-2">
                <FiStar className="text-amber-500" />
                {property.rating}
              </span>

              {property.type && (
                <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full font-medium">
                  {property.type}
                </span>
              )}

            </div>
          </div>

        </div>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-3xl overflow-hidden mb-12">

          <div className="h-[300px] md:h-[460px] bg-gray-200">
            <img
              src={imagesToShow[0]}
              alt={property.name}
              onError={handleImageError}
              loading="eager"
              className="w-full h-full object-cover hover:scale-105 transition duration-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">

            {imagesToShow.slice(1, 3).map((image, index) => (
              <div
                key={`${property.id}-${index}`}
                className="h-[145px] md:h-[223px] bg-gray-200 overflow-hidden"
              >
                <img
                  src={image}
                  alt={`${property.name} view ${index + 2}`}
                  onError={handleImageError}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition duration-700"
                />
              </div>
            ))}

            <div className="col-span-2 bg-emerald-900 rounded-xl p-5 md:p-7 flex flex-col justify-center text-white">
              <p className="text-emerald-200 text-xs font-semibold tracking-widest mb-2">
                YOUR NEXT GETAWAY
              </p>

              <h3 className="text-xl md:text-2xl font-bold">
                Discover comfort.
                <br />
                Create memories.
              </h3>

              <p className="text-emerald-100 text-sm mt-3">
                Find your perfect place to stay with Roamly.
              </p>
            </div>

          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14">

          {/* Left section */}
          <div className="lg:col-span-2">

            {/* Description */}
            <section className="pb-9 border-b border-gray-200">

              <p className="text-sm font-semibold text-emerald-800 mb-3">
                ABOUT THE STAY
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                A place to feel at home
              </h2>

              <p className="text-gray-600 leading-8">
                {property.description}
              </p>

            </section>

            {/* Property information */}
            <section className="py-9 border-b border-gray-200">

              <h2 className="text-2xl font-bold text-gray-900 mb-7">
                Property information
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

                <div className="bg-white border border-gray-100 rounded-2xl p-5">
                  <FiUsers className="text-emerald-800 text-2xl mb-4" />
                  <p className="text-xl font-bold">
                    {property.maxGuests}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Guests</p>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-5">
                  <span className="text-2xl mb-4 block">🛏️</span>
                  <p className="text-xl font-bold">
                    {property.bedrooms}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Bedrooms</p>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-5">
                  <span className="text-2xl mb-4 block">🛌</span>
                  <p className="text-xl font-bold">
                    {property.beds}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Beds</p>
                </div>

                <div className="bg-white border border-gray-100 rounded-2xl p-5">
                  <span className="text-2xl mb-4 block">🚿</span>
                  <p className="text-xl font-bold">
                    {property.bathrooms}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Bathrooms</p>
                </div>

              </div>
            </section>

            {/* Amenities */}
            <section className="py-9 border-b border-gray-200">

              <p className="text-sm font-semibold text-emerald-800 mb-3">
                COMFORT AND CONVENIENCE
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-7">
                What this place offers
              </h2>

              {property.amenities.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {property.amenities.map((amenity, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 text-gray-600"
                    >
                      <span className="w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center">
                        <FiCheck className="text-emerald-800" />
                      </span>

                      <span className="font-medium">{amenity}</span>
                    </div>
                  ))}

                </div>
              ) : (
                <p className="text-gray-500">
                  No amenities listed yet.
                </p>
              )}

            </section>

            {/* Booking assurance */}
            <section className="py-9">

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                  <FiShield className="text-emerald-800 text-xl" />
                </div>

                <div>
                  <h3 className="font-bold text-gray-900">
                    Book with confidence
                  </h3>

                  <p className="text-sm text-gray-500 leading-6 mt-2">
                    Review your reservation and complete demo payment before your stay is saved.
                  </p>
                </div>
              </div>

            </section>

          </div>

          {/* Booking card */}
          <aside>

            <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-7 shadow-lg lg:sticky lg:top-8">

              <div className="flex justify-between items-start gap-3 mb-5">

                <div>
                  <p className="text-2xl font-extrabold text-gray-900">
                    ₦{formatPrice(property.price)}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    per night
                  </p>
                </div>

                <div className="flex items-center gap-1 text-sm font-semibold">
                  <FiStar className="text-amber-500" />
                  {property.rating}
                </div>

              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden mb-4">

                <div className="grid grid-cols-2">

                  <div className="p-4 border-r border-b border-gray-200">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-800 mb-3">
                      <FiCalendar className="text-emerald-800" />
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
                      className="w-full text-sm outline-none bg-transparent"
                    />
                  </div>

                  <div className="p-4 border-b border-gray-200">
                    <label className="flex items-center gap-2 text-xs font-bold text-gray-800 mb-3">
                      <FiCalendar className="text-emerald-800" />
                      CHECK-OUT
                    </label>

                    <input
                      type="date"
                      min={checkIn || getToday()}
                      value={checkOut}
                      onChange={(event) => setCheckOut(event.target.value)}
                      className="w-full text-sm outline-none bg-transparent"
                    />
                  </div>

                </div>

                <div className="p-4">
                  <label className="flex items-center gap-2 text-xs font-bold text-gray-800 mb-3">
                    <FiUsers className="text-emerald-800" />
                    GUESTS
                  </label>

                  <select
                    value={guests}
                    onChange={(event) =>
                      setGuests(Number(event.target.value))
                    }
                    className="w-full text-sm outline-none bg-transparent"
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
                </div>

              </div>

              {/* Price calculation */}
              {nights > 0 && (
                <div className="bg-emerald-50 rounded-2xl p-5 mb-5">

                  <div className="flex justify-between text-sm text-gray-600">
                    <span>
                      ₦{formatPrice(property.price)} × {nights}{' '}
                      {nights === 1 ? 'night' : 'nights'}
                    </span>

                    <span className="font-semibold">
                      ₦{formatPrice(totalPrice)}
                    </span>
                  </div>

                  <div className="flex justify-between mt-4 pt-4 border-t border-emerald-100">
                    <span className="font-bold text-gray-900">
                      Total price
                    </span>

                    <span className="font-extrabold text-emerald-900">
                      ₦{formatPrice(totalPrice)}
                    </span>
                  </div>

                </div>
              )}

              <button
                type="button"
                onClick={handleBooking}
                className="w-full bg-emerald-900 text-white py-4 rounded-xl font-bold hover:bg-emerald-800 transition"
              >
                Continue to payment
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                Demo payment only. No real money will be charged.
              </p>

              <div className="border-t border-gray-100 mt-6 pt-5 flex items-center gap-3 text-sm text-gray-500">
                <FiShield className="text-emerald-800 text-lg" />
                <span>Secure reservation through Roamly</span>
              </div>

            </div>

          </aside>

        </div>

      </main>

      {/* Footer */}
      <footer className="bg-emerald-950 text-white mt-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4">

          <Link to="/" className="text-2xl font-extrabold">
            roamly<span className="text-amber-400">.</span>
          </Link>

          <p className="text-sm text-emerald-100">
            Discover places. Create memories.
          </p>

          <p className="text-xs text-emerald-200">
            © {new Date().getFullYear()} Roamly. All rights reserved.
          </p>

        </div>
      </footer>

    </div>
  )
}

export default PropertyDetails
