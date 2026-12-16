import React from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import properties from '../data/properties'
import {
  FiArrowLeft,
  FiMapPin,
  FiStar,
  FiUsers,
  FiHeart,
  FiCheck,
} from 'react-icons/fi'

const PropertyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const property = properties.find(
    (item) => item.id === Number(id)
  )

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold mb-4">Property not found</h1>
        <Link to="/" className="text-emerald-700 font-semibold">
          Return to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-gray-800">

      {/* Navbar */}
      <nav className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <Link to="/" className="text-3xl font-extrabold text-emerald-800">
            roamly<span className="text-gray-800">.</span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold hover:text-emerald-700"
          >
            <FiArrowLeft />
            Back to home
          </Link>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Property heading */}
        {/* Property heading */}
<div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-7">

  <div>
    <h1 className="text-3xl md:text-4xl font-bold">
      {property.name}
    </h1>

    <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-gray-500">
      <span className="flex items-center gap-1">
        <FiMapPin />
        {property.location}
      </span>

      <span className="flex items-center gap-1">
        <FiStar className="text-yellow-500" />
        {property.rating}
      </span>

      <span>{property.type}</span>
    </div>
  </div>

  <Link
  to="/signup"
  onClick={() => console.log('Save link clicked')}
  className="inline-flex items-center gap-2 border rounded-full px-5 py-3 text-sm font-semibold hover:bg-gray-50 cursor-pointer"
>
  <FiHeart />
  Save
</Link>

</div>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl overflow-hidden mb-12">

          <div className="h-[350px] md:h-[430px]">
            <img
              src={property.images[0]}
              alt={property.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {property.images.slice(1).map((image, index) => (
              <div key={index} className="h-[170px] md:h-[208px]">
                <img
                  src={image}
                  alt={`${property.name} ${index + 2}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          <div className="lg:col-span-2">

            <h2 className="text-2xl font-bold mb-3">
              About this property
            </h2>

            <p className="text-gray-600 leading-8">
              {property.description}
            </p>

            <div className="border-t border-b py-7 my-8">
              <h2 className="text-xl font-bold mb-5">
                Property information
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-sm">
                <div>
                  <FiUsers className="text-emerald-700 text-xl mb-2" />
                  <p className="font-bold">{property.maxGuests} Guests</p>
                </div>

                <div>
                  <p className="text-emerald-700 text-xl mb-2">🛏️</p>
                  <p className="font-bold">{property.bedrooms} Bedrooms</p>
                </div>

                <div>
                  <p className="text-emerald-700 text-xl mb-2">🛌</p>
                  <p className="font-bold">{property.beds} Beds</p>
                </div>

                <div>
                  <p className="text-emerald-700 text-xl mb-2">🚿</p>
                  <p className="font-bold">{property.bathrooms} Bathrooms</p>
                </div>
              </div>
            </div>

            {/* Amenities */}
            <h2 className="text-2xl font-bold mb-5">
              What this place offers
            </h2>

            <div className="grid grid-cols-2 gap-5 mb-10">
              {property.amenities.map((amenity, index) => (
                <div key={index} className="flex items-center gap-3 text-gray-600">
                  <FiCheck className="text-emerald-700" />
                  {amenity}
                </div>
              ))}
            </div>

          </div>

          {/* Booking card */}
          <div>
            <div className="border border-gray-200 rounded-2xl p-7 shadow-lg sticky top-8">

              <p className="text-2xl font-bold mb-2">
                ₦{property.price.toLocaleString('en-NG')}
                <span className="text-sm font-normal text-gray-500">
                  {' '} / night
                </span>
              </p>

              <div className="flex items-center gap-2 text-sm mb-6">
                <FiStar className="text-yellow-500" />
                {property.rating}
              </div>

              <div className="grid grid-cols-2 border rounded-xl overflow-hidden mb-4">
                <div className="p-3 border-r">
                  <label className="block text-xs font-bold mb-2">
                    CHECK-IN
                  </label>
                  <input type="date" className="w-full text-sm outline-none" />
                </div>

                <div className="p-3">
                  <label className="block text-xs font-bold mb-2">
                    CHECK-OUT
                  </label>
                  <input type="date" className="w-full text-sm outline-none" />
                </div>
              </div>

              <label className="block text-xs font-bold mb-2">
                GUESTS
              </label>

              <select className="w-full border rounded-xl p-3 mb-5 outline-none">
                {Array.from(
                  { length: property.maxGuests },
                  (_, index) => (
                    <option key={index} value={index + 1}>
                      {index + 1} {index === 0 ? 'Guest' : 'Guests'}
                    </option>
                  )
                )}
              </select>

              {/* Reserve button */}
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="w-full bg-emerald-800 text-white py-4 rounded-xl font-bold hover:bg-emerald-900 transition"
              >
                Reserve now
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                You won't be charged yet.
              </p>

            </div>
          </div>

        </div>
      </main>
    </div>
  )
}

export default PropertyDetails
