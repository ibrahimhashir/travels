
import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import properties from '../Data/properties'
import Navbar from '../Components/Navbar'
import {
  FiMapPin,
  FiStar,
  FiUsers,
  FiCalendar,
  FiArrowLeft,
  FiArrowRight,
} from 'react-icons/fi'

const SearchResults = () => {
  const [searchParams] = useSearchParams()

  const destination = searchParams.get('destination') || ''
  const checkIn = searchParams.get('checkIn') || ''
  const checkOut = searchParams.get('checkOut') || ''
  const guests = searchParams.get('guests') || '1'

  const guestCount = parseInt(guests, 10) || 1

  // Find properties in the searched destination
  const filteredProperties = properties.filter((property) => {
    const matchesDestination = property.location
      .toLowerCase()
      .includes(destination.toLowerCase())

    const matchesGuests = property.maxGuests >= guestCount

    return matchesDestination && matchesGuests
  })

  const formatDate = (date) => {
    if (!date) return 'Not selected'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-GB',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }
    )
  }

  return (
    <div className="min-h-screen bg-[#f8faf9] text-slate-900">
      <Navbar />

      {/* PAGE HEADER */}
      <section className="bg-emerald-950 px-5 py-14 text-white">
        <div className="mx-auto max-w-7xl">

          <Link
            to="/destinations"
            className="mb-8 inline-flex items-center gap-2 text-sm text-emerald-100 transition hover:text-amber-400"
          >
            <FiArrowLeft />
            Back to destinations
          </Link>

          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-amber-400">
            Your next adventure
          </p>

          <h1 className="text-3xl font-extrabold md:text-5xl">
            Stays in {destination}
          </h1>

          <p className="mt-3 text-emerald-100">
            Find the perfect place for your next stay.
          </p>

          {/* SEARCH DETAILS */}
          <div className="mt-8 flex flex-wrap gap-5 text-sm text-emerald-50">

            <span className="flex items-center gap-2">
              <FiMapPin />
              {destination}
            </span>

            <span className="flex items-center gap-2">
              <FiCalendar />
              {formatDate(checkIn)} – {formatDate(checkOut)}
            </span>

            <span className="flex items-center gap-2">
              <FiUsers />
              {guestCount} {guestCount === 1 ? 'Guest' : 'Guests'}
            </span>

          </div>
        </div>
      </section>

      {/* SEARCH RESULTS */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">
              Available accommodation
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {filteredProperties.length} {filteredProperties.length === 1
                ? 'property'
                : 'properties'} found
            </p>
          </div>
        </div>

        {filteredProperties.length > 0 ? (

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

            {filteredProperties.map((property) => (

              <div
                key={property.id}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                {/* PROPERTY IMAGE */}
                <div className="relative h-64 overflow-hidden">

                  <img
                    src={property.image}
                    alt={property.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-900">
                    {property.type}
                  </span>

                </div>

                {/* PROPERTY DETAILS */}
                <div className="p-5">

                  <div className="mb-3 flex items-center justify-between gap-2">

                    <p className="flex items-center gap-1 text-sm text-gray-500">
                      <FiMapPin className="shrink-0" />
                      {property.location}
                    </p>

                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                      <FiStar className="fill-amber-400 text-amber-400" />
                      {property.rating}
                    </span>

                  </div>

                  <h3 className="text-lg font-bold">
                    {property.name}
                  </h3>

                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                    <FiUsers />
                    Up to {property.maxGuests} guests
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">

                    <p className="text-lg font-extrabold text-emerald-900">
                      ₦{Number(property.price).toLocaleString('en-NG')}
                      <span className="text-sm font-normal text-gray-500">
                        {' '}/ night
                      </span>
                    </p>

                    <Link
                      to={`/stays/${property.id}`}
                      className="flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:text-amber-600"
                    >
                      View details
                      <FiArrowRight />
                    </Link>

                  </div>
                </div>
              </div>

            ))}

          </div>

        ) : (

          /* EMPTY STATE */
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">

            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-900">
              <FiMapPin size={28} />
            </div>

            <h3 className="text-2xl font-bold">
              No stays found
            </h3>

            <p className="mx-auto mt-3 max-w-md leading-7 text-gray-500">
              We couldn't find accommodation matching your search in {destination}.
              Try another destination or adjust your guest count.
            </p>

            <Link
              to="/destinations"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-900 px-7 py-4 font-semibold text-white transition hover:bg-emerald-800"
            >
              Explore destinations
              <FiArrowRight />
            </Link>

          </div>

        )}

      </section>
    </div>
  )
}

export default SearchResults
