
import { useState, useContext, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  FiHeart,
  FiStar,
  FiMapPin,
  FiHome,
  FiUsers,
} from 'react-icons/fi'

import properties from '../Data/Properties.jsx'
import Navbar from '../Components/Navbar'
import { SavedPropertiesContext } from '../context/SavedPropertiesContext'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase/config'

const fallbackImage =
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200'

function Stays() {
  const { savedProperties, toggleSave } = useContext(SavedPropertiesContext)

  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('destination') || ''

  const setSearch = (value) => {
    const nextParams = new URLSearchParams(searchParams)

    if (value) nextParams.set('destination', value)
    else nextParams.delete('destination')

    setSearchParams(nextParams, { replace: true })
  }

  const [selectedType, setSelectedType] = useState('All')
  const [hostProperties, setHostProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchHostProperties = async () => {
      try {
        setLoading(true)
        setError('')

        const propertiesQuery = query(
          collection(db, 'properties'),
          where('status', '==', 'Approved')
        )

        const snapshot = await getDocs(propertiesQuery)

        const fetchedProperties = snapshot.docs.map((propertyDoc) => ({
          id: propertyDoc.id,
          ...propertyDoc.data(),
          isHostProperty: true,
        }))

        setHostProperties(fetchedProperties)
      } catch (err) {
        console.error('Error fetching properties:', err)
        setError('Unable to load host properties. Please refresh the page.')
      } finally {
        setLoading(false)
      }
    }

    fetchHostProperties()
  }, [])

  const allProperties = [
    ...(Array.isArray(properties) ? properties : []),
    ...hostProperties,
  ].map((property) => ({
    ...property,
    id: property.id,
    name: property.name || property.title || 'Unnamed Property',
    location: property.location || property.address || 'Location unavailable',
    type: property.type || property.category || 'Apartment',
    image: property.image || property.imageUrl || fallbackImage,
    price: Number(property.price) || 0,
    rating: property.rating || 'New',
    bedrooms: property.bedrooms || 0,
    beds: property.beds || 0,
    bathrooms: property.bathrooms || 0,
  }))

  const filteredProperties = allProperties.filter((property) => {
    const searchValue = search.toLowerCase()

    const matchesSearch =
      property.name.toLowerCase().includes(searchValue) ||
      property.location.toLowerCase().includes(searchValue)

    const propertyType = property.type.toLowerCase() === 'guest house'
      ? 'guesthouse'
      : property.type.toLowerCase()

    const matchesType =
      selectedType === 'All' ||
      propertyType === selectedType.toLowerCase()

    return matchesSearch && matchesType
  })

  const categories = [
    'All',
    'Apartment',
    'Villa',
    'Guesthouse',
    'Hotel',
  ]

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-50 px-5 py-12">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-emerald-700">
              Find your perfect stay
            </p>

            <h1 className="mb-3 text-3xl font-extrabold text-gray-900 md:text-4xl">
              Discover beautiful places to stay
            </h1>

            <p className="max-w-2xl text-gray-500">
              Explore comfortable apartments, villas and unique places
              for your next trip.
            </p>
          </div>

          {/* Search */}
          <div className="mb-8">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by property name or location..."
              className="w-full rounded-xl border border-gray-200 bg-white px-5 py-4 outline-none transition focus:border-emerald-700"
            />
          </div>

          {/* Categories */}
          <div className="mb-8 flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedType(category)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  selectedType === category
                    ? 'bg-emerald-900 text-white'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-emerald-800 hover:text-emerald-800'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Available stays
            </h2>

            <p className="text-sm text-gray-500">
              {filteredProperties.length} properties found
            </p>
          </div>

          {loading && (
            <div className="py-16 text-center text-gray-500">
              Loading properties...
            </div>
          )}

          {!loading && error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {!loading && (
            <>
              {filteredProperties.length > 0 ? (
                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProperties.map((property) => {
                    const isSaved = savedProperties?.some(
                      (saved) => saved.id === property.id
                    )

                    return (
                      <div
                        key={property.id}
                        className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                      >
                        {/* Image */}
                        <div className="relative h-60 overflow-hidden">
                          <img
                            src={property.image}
                            alt={property.name}
                            onError={(e) => {
                              e.currentTarget.src = fallbackImage
                            }}
                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                          />

                          {property.isHostProperty && (
                            <span className="absolute left-4 top-4 rounded-full bg-emerald-900 px-3 py-1.5 text-xs font-semibold text-white">
                              Roamly Host
                            </span>
                          )}

                          <button
                            onClick={() => toggleSave(property)}
                            aria-label="Save property"
                            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
                          >
                            <FiHeart
                              className={
                                isSaved
                                  ? 'fill-red-500 text-red-500'
                                  : 'text-gray-700'
                              }
                            />
                          </button>
                        </div>

                        {/* Details */}
                        <div className="p-5">
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                              {property.type}
                            </span>

                            <span className="flex items-center gap-1 text-sm text-gray-600">
                              <FiStar className="fill-amber-400 text-amber-400" />
                              {property.rating}
                            </span>
                          </div>

                          <h3 className="mb-2 text-lg font-bold text-gray-900">
                            {property.name}
                          </h3>

                          <p className="mb-4 flex items-center gap-2 text-sm text-gray-500">
                            <FiMapPin />
                            {property.location}
                          </p>

                          <div className="mb-5 flex flex-wrap gap-4 border-b border-gray-100 pb-5 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <FiHome />
                              {property.bedrooms} bedrooms
                            </span>

                            <span className="flex items-center gap-1">
                              <FiUsers />
                              {property.beds} beds
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xl font-extrabold text-emerald-900">
                                ₦{property.price.toLocaleString()}
                              </p>

                              <p className="text-xs text-gray-400">
                                per night
                              </p>
                            </div>

                            <Link
                              to={`/stays/${property.id}`}
                              className="rounded-full bg-emerald-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                            >
                              View Details
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-white py-16 text-center">
                  <h3 className="mb-2 text-xl font-bold text-gray-800">
                    No properties found
                  </h3>

                  <p className="text-gray-500">
                    Try another search or select a different category.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default Stays
