import React, { useState, useContext } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import properties from '../Data/Properties.jsx'
import Navbar from '../Components/Navbar'
import { SavedPropertiesContext } from '../context/SavedPropertiesContext'

const fallbackImage =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200'

function Stays() {
  console.log('Properties loaded:', properties.length)
  const { savedProperties, toggleSave } = useContext(SavedPropertiesContext)

  const [searchParams] = useSearchParams()
  const destination = searchParams.get('destination') || ''

  const [search, setSearch] = useState(destination)
  const [selectedType, setSelectedType] = useState('All')

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.location.toLowerCase().includes(search.toLowerCase()) ||
      property.name.toLowerCase().includes(search.toLowerCase())

    const matchesType =
      selectedType === 'All' || property.type === selectedType

    return matchesSearch && matchesType
  })

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-7xl">

          <h1 className="mb-3 text-4xl font-bold text-gray-900">
            Find Your Perfect Stay
          </h1>

          <p className="mb-8 text-gray-500">
            Discover comfortable places to stay for your next trip.
          </p>

          <input
            type="text"
            placeholder="Search by property name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="mb-6 w-full rounded-xl border border-gray-200 bg-white p-4 outline-none focus:border-emerald-800"
          />

          <div className="mb-8 flex flex-wrap gap-3">
            {['All', 'Apartment', 'Villa', 'Guesthouse'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`rounded-full px-5 py-2 text-sm font-medium ${
                  selectedType === type
                    ? 'bg-emerald-900 text-white'
                    : 'border border-gray-200 bg-white text-gray-700'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <div
                key={property.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative">
                  <img
                       src={property.image?.replace('w=1200', 'w=600')}
                      alt={property.name}
                       loading="lazy"
                       decoding="async"
                       fetchPriority="low"
                       className="h-60 w-full object-cover"
                       onError={(e) => {
                       e.currentTarget.onerror = null
                       e.currentTarget.src = fallbackImage
                       }}
                    />
                  <button
                    onClick={() => toggleSave(property.id)}
                    aria-label="Save property"
                    aria-pressed={savedProperties.includes(property.id)}
                    className={`absolute right-4 top-4 text-3xl ${
                      savedProperties.includes(property.id)
                        ? 'text-red-500'
                        : 'text-white'
                    }`}
                  >
                    {savedProperties.includes(property.id) ? '♥' : '♡'}
                  </button>
                </div>

                <div className="p-5">
                  <div className="mb-2 flex justify-between gap-3">
                    <h2 className="font-semibold text-gray-900">
                      {property.name}
                    </h2>
                    <span className="shrink-0 text-sm">
                      ★ {property.rating}
                    </span>
                  </div>

                  <p className="mb-3 text-sm text-gray-500">
                    {property.location}
                  </p>

                  <p className="mb-4 text-sm text-gray-600">
                    {property.bedrooms} bedrooms · {property.beds} beds ·{' '}
                    {property.bathrooms} bathrooms
                  </p>

                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-emerald-900">
                      ₦{property.price.toLocaleString()}
                      <span className="font-normal text-gray-500">
                        {' '}/ night
                      </span>
                    </p>

                    <Link
                      to={`/stays/${property.id}`}
                      className="shrink-0 rounded-full bg-emerald-900 px-4 py-2 text-sm text-white hover:bg-emerald-800"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProperties.length === 0 && (
            <p className="py-12 text-center text-gray-500">
              No properties found. Try another search.
            </p>
          )}

        </div>
      </div>
    </>
  )
}

export default Stays
