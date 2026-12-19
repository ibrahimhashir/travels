
import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

function EditProperty() {
  const { id } = useParams()
  const navigate = useNavigate()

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
    amenities: []
  })

  const [loading, setLoading] = useState(true)

  const availableAmenities = [
    'Wi-Fi',
    'Swimming Pool',
    'Free Parking',
    'Air Conditioning',
    'Kitchen',
    'Television',
    'Workspace',
    'Gym'
  ]

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem('hostProperties') || '[]'
    )

    const selectedProperty = saved.find(
      item => String(item.id) === String(id)
    )

    if (selectedProperty) {
      setProperty({
        name: selectedProperty.name || '',
        location: selectedProperty.location || '',
        price: selectedProperty.price || '',
        type: selectedProperty.type || '',
        image: selectedProperty.image || '',
        description: selectedProperty.description || '',
        bedrooms: selectedProperty.bedrooms || '',
        beds: selectedProperty.beds || '',
        bathrooms: selectedProperty.bathrooms || '',
        maxGuests: selectedProperty.maxGuests || '',
        amenities: selectedProperty.amenities || []
      })
    }

    setLoading(false)
  }, [id])

  const handleChange = (e) => {
    setProperty({
      ...property,
      [e.target.name]: e.target.value
    })
  }

  const handleAmenityChange = (amenity) => {
    setProperty(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(item => item !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const saved = JSON.parse(
      localStorage.getItem('hostProperties') || '[]'
    )

    const updated = saved.map(item =>
      String(item.id) === String(id)
        ? {
            ...item,
            ...property,
            price: Number(property.price),
            bedrooms: Number(property.bedrooms),
            beds: Number(property.beds),
            bathrooms: Number(property.bathrooms),
            maxGuests: Number(property.maxGuests)
          }
        : item
    )

    localStorage.setItem(
      'hostProperties',
      JSON.stringify(updated)
    )

    alert('Property updated successfully!')

    navigate('/host/dashboard')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading property...
      </div>
    )
  }

  if (!JSON.parse(localStorage.getItem('hostProperties') || '[]')
    .some(item => String(item.id) === String(id))) {
    return (
      <div className="min-h-screen bg-gray-50 p-10 text-center">
        <h1 className="text-2xl font-bold">Property not found</h1>
        <Link
          to="/host/dashboard"
          className="mt-5 inline-block text-emerald-800"
        >
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-12">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm">

        <Link
          to="/host/dashboard"
          className="text-sm font-semibold text-emerald-800"
        >
          ← Back to dashboard
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Edit property
        </h1>

        <p className="mt-2 text-gray-500">
          Update your property information below.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          <div>
            <label className="mb-2 block font-medium">
              Property name
            </label>
            <input
              name="name"
              value={property.name}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Location
            </label>
            <input
              name="location"
              value={property.location}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">
                Price per night (₦)
              </label>
              <input
                type="number"
                name="price"
                value={property.price}
                onChange={handleChange}
                min="1"
                required
                className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Property type
              </label>
              <select
                name="type"
                value={property.type}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
              >
                <option value="">Select type</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Hotel">Hotel</option>
                <option value="Guest House">Guest House</option>
              </select>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-xl font-bold">
              Property details
            </h2>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {[
                ['bedrooms', 'Bedrooms'],
                ['beds', 'Beds'],
                ['bathrooms', 'Bathrooms'],
                ['maxGuests', 'Max guests']
              ].map(([name, label]) => (
                <div key={name}>
                  <label className="mb-2 block text-sm font-medium">
                    {label}
                  </label>
                  <input
                    type="number"
                    name={name}
                    value={property[name]}
                    onChange={handleChange}
                    min={name === 'maxGuests' ? '1' : '0'}
                    required
                    className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-emerald-700"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-xl font-bold">
              Amenities
            </h2>

            <p className="mb-4 text-sm text-gray-500">
              Select the facilities available.
            </p>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {availableAmenities.map(amenity => (
                <label
                  key={amenity}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 hover:border-emerald-700"
                >
                  <input
                    type="checkbox"
                    checked={property.amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                    className="accent-emerald-800"
                  />
                  <span className="text-sm font-medium">
                    {amenity}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Property image URL
            </label>
            <input
              type="url"
              name="image"
              value={property.image}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Description
            </label>
            <textarea
              name="description"
              value={property.description}
              onChange={handleChange}
              rows="5"
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-900 py-4 font-semibold text-white transition hover:bg-emerald-800"
          >
            Save Changes
          </button>

        </form>
      </div>
    </div>
  )
}

export default EditProperty
