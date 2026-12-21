
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiPlus,
  FiTrash2,
  FiHome,
  FiMapPin,
  FiDollarSign,
  FiEye,
  FiUsers,
  FiEdit
} from 'react-icons/fi'

import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

function HostDashboard() {
  const navigate = useNavigate()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProperties = async () => {
      const currentUser = auth.currentUser

      if (!currentUser) {
        navigate('/login')
        return
      }

      try {
        const propertiesQuery = query(
          collection(db, 'properties'),
          where('hostId', '==', currentUser.uid)
        )

        const snapshot = await getDocs(propertiesQuery)

        const hostListings = snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))

        setProperties(hostListings)
      } catch (error) {
        console.error('Error loading properties:', error)
        alert('Unable to load your properties.')
      } finally {
        setLoading(false)
      }
    }

    loadProperties()
  }, [navigate])

  const deleteProperty = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this property?'
    )

    if (!confirmDelete) return

    const currentUser = auth.currentUser

    if (!currentUser) return

    try {
      await deleteDoc(doc(db, 'properties', id))

      setProperties(prev =>
        prev.filter(property => property.id !== id)
      )

      alert('Property deleted successfully!')
    } catch (error) {
      console.error('Error deleting property:', error)
      alert('Unable to delete property. Please try again.')
    }
  }

  const totalPrice = properties.reduce(
    (total, property) => total + Number(property.price || 0),
    0
  )

  const averagePrice = properties.length
    ? totalPrice / properties.length
    : 0

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading your properties...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="font-semibold text-emerald-800">
              ROAMLY HOST
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Your properties
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your spaces in one place.
            </p>
          </div>

          <Link
            to="/host/add-property"
            className="flex items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 font-semibold text-white hover:bg-emerald-800"
          >
            <FiPlus /> Add property
          </Link>
        </div>

        <div className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <div className="rounded-2xl bg-emerald-900 p-6 text-white">
            <FiHome className="text-2xl" />

            <p className="mt-3 text-sm text-emerald-100">
              Total properties
            </p>

            <h2 className="mt-2 text-4xl font-bold">
              {properties.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <FiDollarSign className="text-2xl text-emerald-800" />

            <p className="mt-3 text-sm text-gray-500">
              Combined nightly value
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              ₦{totalPrice.toLocaleString('en-NG')}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <FiDollarSign className="text-2xl text-emerald-800" />

            <p className="mt-3 text-sm text-gray-500">
              Average nightly price
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              ₦{Math.round(averagePrice).toLocaleString('en-NG')}
            </h2>
          </div>

        </div>

        <h2 className="mb-6 text-2xl font-bold text-gray-900">
          Your listings
        </h2>

        {properties.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <FiHome className="mx-auto text-5xl text-emerald-800" />

            <h2 className="mt-4 text-xl font-bold">
              No properties yet
            </h2>

            <p className="mt-2 text-gray-500">
              Start by adding your first accommodation.
            </p>

            <Link
              to="/host/add-property"
              className="mt-6 inline-block rounded-full bg-emerald-900 px-6 py-3 text-white"
            >
              Add your first property
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

            {properties.map(property => (
              <div
                key={property.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <img
                  src={property.image}
                  alt={property.name}
                  className="h-52 w-full object-cover"
                />

                <div className="p-5">

                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-gray-900">
                      {property.name}
                    </h3>

                    <button
                      onClick={() => deleteProperty(property.id)}
                      className="rounded-full bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      aria-label="Delete property"
                    >
                      <FiTrash2 />
                    </button>
                  </div>

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <FiMapPin /> {property.location}
                  </p>

                  <p className="mt-3 font-bold text-emerald-900">
                    ₦{Number(property.price || 0).toLocaleString('en-NG')} / night
                  </p>

                  <div className="mt-4 flex gap-4 text-sm text-gray-500">
                    <span>{property.bedrooms || 0} bedrooms</span>

                    <span className="flex items-center gap-1">
                      <FiUsers />
                      {property.maxGuests || 0} guests
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-amber-700">
                    Status: {property.status || 'Pending'}
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <Link
                      to={`/stays/${property.id}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-emerald-900 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-900 hover:text-white"
                    >
                      <FiEye /> View
                    </Link>

                    <Link
                      to={`/host/edit-property/${property.id}`}
                      className="flex items-center justify-center gap-2 rounded-xl bg-emerald-900 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                    >
                      <FiEdit /> Edit Property
                    </Link>

                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  )
}

export default HostDashboard
