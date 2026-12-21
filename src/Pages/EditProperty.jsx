
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiSave,
  FiHome,
  FiMapPin,
  FiDollarSign,
  FiImage,
  FiUsers,
  FiEdit,
} from 'react-icons/fi'

import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

function EditProperty() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [property, setProperty] = useState({
    name: '',
    location: '',
    price: '',
    type: '',
    image: '',
    description: '',
    bedrooms: '',
    beds: '',
    bathrooms: '',
    maxGuests: '',
    amenities: '',
  })

  useEffect(() => {
    const loadProperty = async () => {
      try {
        const user = auth.currentUser

        if (!user) {
          navigate('/login')
          return
        }

        const propertyRef = doc(db, 'properties', id)
        const propertySnap = await getDoc(propertyRef)

        if (!propertySnap.exists()) {
          setError('Property not found.')
          return
        }

        const data = propertySnap.data()

        if (data.hostId !== user.uid) {
          setError('You are not authorized to edit this property.')
          return
        }

        setProperty({
          name: data.name || '',
          location: data.location || '',
          price: data.price ?? '',
          type: data.type || '',
          image: data.image || '',
          description: data.description || '',
          bedrooms: data.bedrooms ?? '',
          beds: data.beds ?? '',
          bathrooms: data.bathrooms ?? '',
          maxGuests: data.maxGuests ?? '',
          amenities: Array.isArray(data.amenities)
            ? data.amenities.join(', ')
            : data.amenities || '',
        })
      } catch (err) {
        console.error(err)
        setError('Unable to load property. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadProperty()
  }, [id, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target

    setProperty((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const user = auth.currentUser

    if (!user) {
      navigate('/login')
      return
    }

    setSaving(true)
    setError('')

    try {
      const propertyRef = doc(db, 'properties', id)
      const propertySnap = await getDoc(propertyRef)

      if (!propertySnap.exists()) {
        throw new Error('Property not found.')
      }

      if (propertySnap.data().hostId !== user.uid) {
        throw new Error('You are not authorized to edit this property.')
      }

      await updateDoc(propertyRef, {
        name: property.name.trim(),
        location: property.location.trim(),
        price: Number(property.price),
        type: property.type,
        image: property.image.trim(),
        description: property.description.trim(),
        bedrooms: Number(property.bedrooms),
        beds: Number(property.beds),
        bathrooms: Number(property.bathrooms),
        maxGuests: Number(property.maxGuests),
        amenities: property.amenities
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),

        // Edited properties must be reviewed again by admin
        status: 'Pending',
        updatedAt: serverTimestamp(),
      })

      alert('Property updated successfully! It is now awaiting admin approval.')
      navigate('/host/dashboard')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Failed to update property.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading property...</p>
      </div>
    )
  }

  if (error && !property.name) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <p className="text-red-600 mb-4">{error}</p>

        <Link
          to="/host/dashboard"
          className="text-emerald-600 font-semibold"
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const fields = [
    { name: 'name', label: 'Property Name', icon: FiHome, type: 'text' },
    { name: 'location', label: 'Location', icon: FiMapPin, type: 'text' },
    {
      name: 'price',
      label: 'Price Per Night (₦)',
      icon: FiDollarSign,
      type: 'number',
    },
    { name: 'image', label: 'Image URL', icon: FiImage, type: 'url' },
    { name: 'bedrooms', label: 'Bedrooms', icon: FiHome, type: 'number' },
    { name: 'beds', label: 'Beds', icon: FiHome, type: 'number' },
    { name: 'bathrooms', label: 'Bathrooms', icon: FiHome, type: 'number' },
    {
      name: 'maxGuests',
      label: 'Maximum Guests',
      icon: FiUsers,
      type: 'number',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        <Link
          to="/host/dashboard"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-emerald-600 mb-6"
        >
          <FiArrowLeft /> Back to Dashboard
        </Link>

        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FiEdit className="text-emerald-600" />
              Edit Property
            </h1>

            <p className="text-gray-500 mt-2">
              Update your property information below.
            </p>
          </div>

          {error && (
            <p className="bg-red-50 text-red-600 p-3 rounded-lg mb-5">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {fields.slice(0, 4).map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>

                <input
                  type={field.type}
                  name={field.name}
                  value={property[field.name]}
                  onChange={handleChange}
                  required
                  min={field.type === 'number' ? 0 : undefined}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Type
              </label>

              <select
                name="type"
                value={property.type}
                onChange={handleChange}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Select property type</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Hotel">Hotel</option>
                <option value="Guest House">Guest House</option>
                <option value="Resort">Resort</option>
                <option value="House">House</option>
              </select>
            </div>

            {fields.slice(4).map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>

                <input
                  type="number"
                  name={field.name}
                  value={property[field.name]}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amenities (separate with commas)
              </label>

              <input
                type="text"
                name="amenities"
                value={property.amenities}
                onChange={handleChange}
                placeholder="WiFi, Swimming Pool, Parking"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>

              <textarea
                name="description"
                value={property.description}
                onChange={handleChange}
                rows="5"
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
            >
              <FiSave />
              {saving ? 'Saving Changes...' : 'Save Changes'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default EditProperty
