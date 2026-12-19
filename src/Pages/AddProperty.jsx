
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function AddProperty() {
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

  const handleChange = (e) => {
    setProperty({
      ...property,
      [e.target.name]: e.target.value
    })
  }

  const handleAmenityChange = (amenity) => {
    setProperty((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(item => item !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const savedProperties =
      JSON.parse(localStorage.getItem('hostProperties')) || []

    const newProperty = {
      ...property,
      id: Date.now(),
      price: Number(property.price),
      bedrooms: Number(property.bedrooms),
      beds: Number(property.beds),
      bathrooms: Number(property.bathrooms),
      maxGuests: Number(property.maxGuests),
      rating: 'New'
    }

    localStorage.setItem(
      'hostProperties',
      JSON.stringify([...savedProperties, newProperty])
    )

    alert('Your property has been added successfully!')

    navigate('/host/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-12">

      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm">

        <Link to="/host" className="text-sm font-semibold text-emerald-800">
          ← Back to hosting
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          List your property
        </h1>

        <p className="mt-2 text-gray-500">
          Tell travellers about the space you want to share.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">

          {/* Property name */}
          <div>
            <label className="mb-2 block font-medium">
              Property name
            </label>

            <input
              type="text"
              name="name"
              value={property.name}
              onChange={handleChange}
              placeholder="e.g. Luxury Modern Apartment"
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          {/* Location */}
          <div>
            <label className="mb-2 block font-medium">
              Location
            </label>

            <input
              type="text"
              name="location"
              value={property.location}
              onChange={handleChange}
              placeholder="e.g. Lekki, Lagos"
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          {/* Price and property type */}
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
                placeholder="85000"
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

          {/* Property details */}
          <div>
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              Property details
            </h2>

            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Bedrooms
                </label>

                <input
                  type="number"
                  name="bedrooms"
                  value={property.bedrooms}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="2"
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Beds
                </label>

                <input
                  type="number"
                  name="beds"
                  value={property.beds}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="3"
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Bathrooms
                </label>

                <input
                  type="number"
                  name="bathrooms"
                  value={property.bathrooms}
                  onChange={handleChange}
                  min="0"
                  required
                  placeholder="2"
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Max guests
                </label>

                <input
                  type="number"
                  name="maxGuests"
                  value={property.maxGuests}
                  onChange={handleChange}
                  min="1"
                  required
                  placeholder="4"
                  className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-emerald-700"
                />
              </div>

            </div>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="mb-2 text-xl font-bold text-gray-900">
              Amenities
            </h2>

            <p className="mb-4 text-sm text-gray-500">
              Select the facilities available in your property.
            </p>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">

              {availableAmenities.map((amenity) => (
                <label
                  key={amenity}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 transition hover:border-emerald-700"
                >
                  <input
                    type="checkbox"
                    checked={property.amenities.includes(amenity)}
                    onChange={() => handleAmenityChange(amenity)}
                    className="h-4 w-4 accent-emerald-800"
                  />

                  <span className="text-sm font-medium text-gray-700">
                    {amenity}
                  </span>
                </label>
              ))}

            </div>
          </div>

          {/* Image */}
          <div>
            <label className="mb-2 block font-medium">
              Property image URL
            </label>

            <input
              type="url"
              name="image"
              value={property.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={property.description}
              onChange={handleChange}
              placeholder="Describe your property..."
              rows="5"
              required
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-emerald-700"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-900 py-4 font-semibold text-white transition hover:bg-emerald-800"
          >
            Publish Property
          </button>

        </form>
      </div>
    </div>
  )
}

export default AddProperty
