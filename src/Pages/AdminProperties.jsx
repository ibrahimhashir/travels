
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

import {
  FiArrowLeft,
  FiMapPin,
  FiCheckCircle,
  FiXCircle,
  FiRefreshCw,
  FiLogOut,
} from 'react-icons/fi'

function AdminProperties() {
  const navigate = useNavigate()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkingAccess, setCheckingAccess] = useState(true)
  const [updatingProperty, setUpdatingProperty] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate('/login', { replace: true })
        return
      }

      try {
        const userRef = doc(db, 'users', user.uid)
        const userSnapshot = await getDoc(userRef)

        if (!userSnapshot.exists() || userSnapshot.data().role !== 'admin') {
          navigate('/dashboard', { replace: true })
          return
        }

        setCheckingAccess(false)
        fetchProperties()
      } catch (err) {
        console.error('Admin verification failed:', err)
        setError('Unable to verify admin access.')
        setCheckingAccess(false)
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [navigate])

  async function fetchProperties() {
    try {
      setLoading(true)
      setError('')

      const snapshot = await getDocs(collection(db, 'properties'))

      const propertyList = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }))

      propertyList.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0
        const dateB = b.createdAt?.toMillis?.() || 0
        return dateB - dateA
      })

      setProperties(propertyList)
    } catch (err) {
      console.error('Error fetching properties:', err)
      setError('Could not load properties. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handlePropertyDecision = async (propertyId, status) => {
    const action = status === 'Approved' ? 'approve' : 'decline'

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this property?`
    )

    if (!confirmed) return

    try {
      setUpdatingProperty(propertyId)

      await updateDoc(doc(db, 'properties', propertyId), {
        status,
        reviewedAt: serverTimestamp(),
        reviewedBy: auth.currentUser.uid,
      })

      setProperties((previous) =>
        previous.map((property) =>
          property.id === propertyId
            ? { ...property, status }
            : property
        )
      )
    } catch (err) {
      console.error('Property update failed:', err)
      alert('Unable to update property. Please try again.')
    } finally {
      setUpdatingProperty('')
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Logout failed:', err)
      alert('Unable to log out. Please try again.')
    }
  }

  const pendingCount = properties.filter(
    (property) => property.status === 'Pending'
  ).length

  if (checkingAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Checking admin access...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <button
              onClick={() => navigate('/admin')}
              className="flex items-center gap-2 text-gray-500 hover:text-blue-600 mb-3"
            >
              <FiArrowLeft />
              Back to Overview
            </button>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Property Management
            </h1>

            <p className="text-gray-500 mt-1">
              Review and manage host property submissions.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchProperties}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-white hover:bg-gray-100"
            >
              <FiRefreshCw />
              Refresh
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
            >
              <FiLogOut />
              Logout
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-5 mb-6">
          <p className="text-gray-500 text-sm">Pending Submissions</p>
          <h2 className="text-3xl font-bold text-orange-500 mt-2">
            {pendingCount}
          </h2>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-gray-500">
            Loading properties...
          </div>
        ) : properties.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <h3 className="text-lg font-semibold text-gray-800">
              No properties submitted yet
            </h3>
            <p className="text-gray-500 mt-2">
              Host submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {properties.map((property) => (
              <div
                key={property.id}
                className="bg-white rounded-xl shadow-sm border overflow-hidden"
              >
                <img
                  src={
                    property.image ||
                    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200'
                  }
                  alt={property.name || 'Property'}
                  className="w-full h-56 object-cover"
                />

                <div className="p-5">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {property.name || 'Unnamed Property'}
                      </h3>

                      <p className="flex items-center gap-1 text-gray-500 text-sm mt-2">
                        <FiMapPin />
                        {property.location || 'Location not provided'}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        property.status === 'Approved'
                          ? 'bg-green-100 text-green-700'
                          : property.status === 'Declined'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {property.status || 'Pending'}
                    </span>
                  </div>

                  <p className="text-blue-600 font-bold text-lg mt-4">
                    ₦{Number(property.price || 0).toLocaleString()}
                    <span className="text-gray-400 text-sm font-normal">
                      {' '} / night
                    </span>
                  </p>

                  <div className="grid grid-cols-3 gap-2 bg-gray-50 rounded-lg p-3 mt-4 text-center">
                    <div>
                      <p className="font-bold">{property.bedrooms || 0}</p>
                      <p className="text-xs text-gray-500">Bedrooms</p>
                    </div>

                    <div>
                      <p className="font-bold">{property.beds || 0}</p>
                      <p className="text-xs text-gray-500">Beds</p>
                    </div>

                    <div>
                      <p className="font-bold">{property.bathrooms || 0}</p>
                      <p className="text-xs text-gray-500">Bathrooms</p>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mt-4">
                    {property.description || 'No description provided.'}
                  </p>

                  <div className="border-t mt-5 pt-4">
                    <p className="text-sm text-gray-500">
                      Host: {property.hostEmail || 'Not provided'}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Guests: {property.maxGuests || 0}
                    </p>
                  </div>

                  {property.status === 'Pending' && (
                    <div className="flex gap-3 mt-5">
                      <button
                        onClick={() =>
                          handlePropertyDecision(property.id, 'Approved')
                        }
                        disabled={updatingProperty === property.id}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        <FiCheckCircle />
                        {updatingProperty === property.id
                          ? 'Updating...'
                          : 'Approve'}
                      </button>

                      <button
                        onClick={() =>
                          handlePropertyDecision(property.id, 'Declined')
                        }
                        disabled={updatingProperty === property.id}
                        className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 disabled:opacity-50"
                      >
                        <FiXCircle />
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminProperties
