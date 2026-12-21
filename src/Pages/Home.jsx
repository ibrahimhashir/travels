
import { useState, useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import properties from '../Data/Properties.jsx'
import Navbar from '../Components/Navbar'
import { SavedPropertiesContext } from '../context/SavedPropertiesContext'

import {
  FiSearch,
  FiMapPin,
  FiCalendar,
  FiUsers,
  FiArrowRight,
  FiHeart,
  FiStar,
  FiShield,
  FiGlobe,
} from 'react-icons/fi'

const fallbackImage =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=85'

const destinations = [
  {
    name: 'Lagos',
    country: 'Nigeria',
    stays: '120+ stays',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=85',
  },
  {
    name: 'Abuja',
    country: 'Nigeria',
    stays: '85+ stays',
    image:
      'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900&q=85',
  },
  {
    name: 'Port Harcourt',
    country: 'Nigeria',
    stays: '70+ stays',
    image:
      'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900&q=85',
  },
  {
    name: 'Oyo',
    country: 'Nigeria',
    stays: '60+ stays',
    image:
      'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900&q=85',
  },
]

const experiences = [
  {
    title: 'Explore Lagos Nightlife',
    location: 'Lagos, Nigeria',
    duration: '4 hours',
    price: '₦35,000',
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900&q=85',
  },
  {
    title: 'African Food Experience',
    location: 'Abuja, Nigeria',
    duration: '3 hours',
    price: '₦25,000',
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?w=900&q=85',
  },
  {
    title: 'Nature & Adventure Tour',
    location: 'Cape Town, South Africa',
    duration: '6 hours',
    price: '₦55,000',
    image:
      'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900&q=85',
  },
]

const Home = () => {
  const navigate = useNavigate()
  const { savedProperties, toggleSave } = useContext(SavedPropertiesContext)

  const [destination, setDestination] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState('1')

  const today = new Date().toISOString().split('T')[0]

  const handleSearch = (event) => {
    event.preventDefault()

    if (!destination.trim() || !checkIn || !checkOut) {
      alert(
        'Please enter a destination and select your check-in and check-out dates.'
      )
      return
    }

    if (checkOut <= checkIn) {
      alert('Check-out date must be after the check-in date.')
      return
    }

    const searchParams = new URLSearchParams({
      destination: destination.trim(),
      checkIn,
      checkOut,
      guests,
    })

    navigate(`/search?${searchParams.toString()}`)
  }

  const handleImageError = (event) => {
    event.currentTarget.onerror = null
    event.currentTarget.src = fallbackImage
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative flex min-h-[620px] items-center overflow-hidden bg-slate-900">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=2000')",
          }}
        />

        <div className="absolute inset-0 bg-black/45" />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-24 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-white md:text-7xl">
              <span className="hero-title-one block">
                Discover places.
              </span>

              <span className="hero-title-two block">
                Create <span className="text-amber-400">memories.</span>
              </span>
            </h1>

            <p className="hero-fade-three mt-6 max-w-xl text-lg leading-8 text-gray-200">
              Find beautiful places to stay and unforgettable experiences
              wherever your journey takes you.
            </p>
          </div>

          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearch}
            className="hero-fade-four mt-12 flex flex-col gap-2 rounded-3xl bg-white p-4 shadow-2xl md:flex-row md:items-center md:gap-0 md:rounded-full md:p-3"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-gray-100 md:rounded-full">
              <FiMapPin className="shrink-0 text-xl text-emerald-800" />

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="destination"
                  className="block text-xs font-bold text-gray-800"
                >
                  Where
                </label>

                <input
                  id="destination"
                  type="text"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="Search destinations"
                  className="w-full bg-transparent text-sm text-gray-600 outline-none"
                />
              </div>
            </div>

            <div className="hidden h-10 border-l border-gray-200 md:block" />

            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-gray-100 md:rounded-full">
              <FiCalendar className="shrink-0 text-xl text-emerald-800" />

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="checkIn"
                  className="block text-xs font-bold text-gray-800"
                >
                  Check in
                </label>

                <input
                  id="checkIn"
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(event) => {
                    setCheckIn(event.target.value)

                    if (checkOut && event.target.value >= checkOut) {
                      setCheckOut('')
                    }
                  }}
                  className="w-full min-w-0 bg-transparent text-sm text-gray-500 outline-none"
                />
              </div>
            </div>

            <div className="hidden h-10 border-l border-gray-200 md:block" />

            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-gray-100 md:rounded-full">
              <FiCalendar className="shrink-0 text-xl text-emerald-800" />

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="checkOut"
                  className="block text-xs font-bold text-gray-800"
                >
                  Check out
                </label>

                <input
                  id="checkOut"
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(event) => setCheckOut(event.target.value)}
                  className="w-full min-w-0 bg-transparent text-sm text-gray-500 outline-none"
                />
              </div>
            </div>

            <div className="hidden h-10 border-l border-gray-200 md:block" />

            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-gray-100 md:rounded-full">
              <FiUsers className="shrink-0 text-xl text-emerald-800" />

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="guests"
                  className="block text-xs font-bold text-gray-800"
                >
                  Who
                </label>

                <select
                  id="guests"
                  value={guests}
                  onChange={(event) => setGuests(event.target.value)}
                  className="w-full bg-transparent text-sm text-gray-600 outline-none"
                >
                  <option value="1">1 guest</option>
                  <option value="2">2 guests</option>
                  <option value="3">3 guests</option>
                  <option value="4">4 guests</option>
                  <option value="5">5 guests</option>
                  <option value="6">6+ guests</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="flex shrink-0 items-center justify-center gap-3 rounded-full bg-emerald-900 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800 hover:shadow-lg"
            >
              <FiSearch />
              Search
            </button>
          </form>

          <p className="mt-5 text-sm text-white/80">
            Popular: Lagos · Abuja · Cape Town · Dubai
          </p>
        </div>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section
        id="destinations"
        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
      >
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-700">
              Explore the world
            </p>

            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Popular destinations
            </h2>

            <p className="mt-3 text-gray-500">
              Find your next favourite place to explore.
            </p>
          </div>

          <a
            href="#destinations"
            className="hidden items-center gap-2 font-semibold text-emerald-800 md:flex"
          >
            View all <FiArrowRight />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {destinations.map((destination) => (
            <div key={destination.name} className="group cursor-pointer">
              <div className="relative h-64 overflow-hidden rounded-2xl md:h-80">
                <img
                  src={destination.image}
                  alt={`${destination.name}, ${destination.country}`}
                  onError={handleImageError}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 text-white">
                  <h3 className="text-xl font-bold">
                    {destination.name}
                  </h3>

                  <p className="mt-1 text-sm text-white/80">
                    {destination.stays}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED STAYS */}
      <section id="stays" className="bg-[#f7f8f5] py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-700">
                Handpicked for you
              </p>

              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                Featured places to stay
              </h2>

              <p className="mt-3 text-gray-500">
                Beautiful spaces for your next getaway.
              </p>
            </div>

            <Link
              to="/stays"
              className="hidden items-center gap-2 font-semibold text-emerald-800 md:flex"
            >
              Explore stays <FiArrowRight />
            </Link>
          </div>

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {properties.slice(0, 3).map((property) => {
              const savedId = `property-${property.id}`

              const isSaved = savedProperties.some(
                (item) => item.savedId === savedId
              )

              return (
                <div
                  key={property.id}
                  className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={property.image}
                      alt={property.name}
                      onError={handleImageError}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-900">
                      {property.type}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleSave(property)}
                      aria-label={
                        isSaved ? 'Remove saved property' : 'Save property'
                      }
                      aria-pressed={isSaved}
                      className="absolute right-4 top-4 z-10 cursor-pointer text-2xl transition"
                    >
                      <FiHeart
                        fill={isSaved ? 'red' : 'none'}
                        color={isSaved ? 'red' : 'white'}
                      />
                    </button>
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-sm text-gray-500">
                        {property.location}
                      </p>

                      <span className="flex items-center gap-1 text-sm font-semibold">
                        <FiStar className="fill-amber-400 text-amber-400" />
                        {property.rating}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold">{property.name}</h3>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <p className="text-lg font-extrabold text-emerald-900">
                        {property.price}
                        <span className="text-sm font-normal text-gray-500">
                          {' '}
                          / night
                        </span>
                      </p>

                      <Link
                        to={`/stays/${property.id}`}
                        className="flex items-center gap-2 text-sm font-bold text-emerald-800"
                      >
                        View details <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* EXPERIENCES */}
      <section
        id="experiences"
        className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
      >
        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-700">
            More than just a stay
          </p>

          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Unforgettable experiences
          </h2>

          <p className="mt-3 text-gray-500">
            Discover local adventures, culture, food and more.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {experiences.map((experience) => (
            <div
              key={experience.title}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:shadow-xl"
            >
              <div className="h-60 overflow-hidden">
                <img
                  src={experience.image}
                  alt={experience.title}
                  onError={handleImageError}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-5">
                <p className="text-sm text-gray-500">
                  {experience.location}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {experience.title}
                </h3>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-xs text-gray-500">
                      {experience.duration}
                    </p>

                    <p className="mt-1 font-extrabold text-emerald-900">
                      {experience.price}
                      <span className="text-xs font-normal text-gray-500">
                        {' '}
                        / person
                      </span>
                    </p>
                  </div>

                  <Link
                    to="/experiences"
                    className="rounded-full bg-emerald-50 p-3 text-emerald-900 transition hover:bg-emerald-900 hover:text-white"
                  >
                    <FiArrowRight />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="bg-emerald-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-amber-400">
              Travel with confidence
            </p>

            <h2 className="text-3xl font-bold md:text-4xl">
              Every journey deserves a better beginning.
            </h2>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            <div className="text-center">
              <FiShield className="mx-auto mb-5 text-4xl text-amber-400" />
              <h3 className="text-xl font-bold">Trusted stays</h3>

              <p className="mt-3 leading-7 text-emerald-100/70">
                Discover quality accommodation and verified hosts with
                confidence.
              </p>
            </div>

            <div className="text-center">
              <FiGlobe className="mx-auto mb-5 text-4xl text-amber-400" />
              <h3 className="text-xl font-bold">Local experiences</h3>

              <p className="mt-3 leading-7 text-emerald-100/70">
                Connect with unique activities and experiences at every
                destination.
              </p>
            </div>

            <div className="text-center">
              <FiHeart className="mx-auto mb-5 text-4xl text-amber-400" />
              <h3 className="text-xl font-bold">Made for travellers</h3>

              <p className="mt-3 leading-7 text-emerald-100/70">
                Find accommodation and adventures together in one convenient
                place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BECOME A HOST */}
      <section id="host" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-[#f4f0e8] md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 md:p-14">
            <p className="mb-4 text-sm font-bold uppercase tracking-widest text-emerald-800">
              Share your space
            </p>

            <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">
              Turn your space into someone's next adventure.
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              Welcome travellers, showcase your property and create
              opportunities by becoming a Roamly host.
            </p>

            <Link
              to="/host"
              className="mt-8 flex w-fit items-center gap-3 rounded-full bg-emerald-900 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800"
            >
              Become a host <FiArrowRight />
            </Link>
          </div>

          <div className="min-h-80">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000"
              alt="Beautiful modern accommodation"
              onError={handleImageError}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#101f1b] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-4 lg:px-8">
          <div>
            <Link to="/" className="text-3xl font-extrabold">
              roam<span className="text-amber-400">ly.</span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Discover beautiful stays and unforgettable experiences. Your
              next journey starts with Roamly.
            </p>
          </div>

          <div>
            <h3 className="mb-5 font-bold">Explore</h3>

            <div className="flex flex-col gap-4 text-sm text-gray-400">
              <Link to="/stays" className="hover:text-white">
                Find stays
              </Link>

              <Link to="/experiences" className="hover:text-white">
                Experiences
              </Link>

              <Link to="/destinations" className="hover:text-white">
                Destinations
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-5 font-bold">Company</h3>

            <div className="flex flex-col gap-4 text-sm text-gray-400">
              <Link to="/about" className="hover:text-white">
                About us
              </Link>

              <Link to="/contact" className="hover:text-white">
                Contact
              </Link>

              <Link to="/host" className="hover:text-white">
                Become a host
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-5 font-bold">Support</h3>

            <div className="flex flex-col gap-4 text-sm text-gray-400">
              <a href="#" className="hover:text-white">
                Help centre
              </a>

              <a href="#" className="hover:text-white">
                Privacy policy
              </a>

              <a href="#" className="hover:text-white">
                Terms of service
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 px-5 py-6 text-center text-sm text-gray-500">
          © 2026 Roamly. All rights reserved.
        </div>
      </footer>
    </div>
  )
}

export default Home
