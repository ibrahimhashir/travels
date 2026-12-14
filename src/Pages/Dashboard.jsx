
import React from 'react'
import { Link } from 'react-router-dom'
import {
  FiHome,
  FiCalendar,
  FiHeart,
  FiUser,
  FiSettings,
  FiLogOut,
  FiMapPin,
} from 'react-icons/fi'

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white border-b px-6 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">

          <Link to="/" className="text-3xl font-extrabold text-emerald-800">
            roamly.
          </Link>

          <Link
            to="/"
            className="text-sm font-semibold text-gray-600 hover:text-emerald-800"
          >
            Explore Stays
          </Link>

        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Welcome */}
        <div className="mb-10">
          <p className="text-emerald-700 font-semibold mb-2">
            USER DASHBOARD
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Welcome back!
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your bookings, profile and travel experiences.
          </p>
        </div>

        {/* Dashboard cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          <div className="bg-white p-7 rounded-2xl shadow-sm border">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-xl flex items-center justify-center mb-5">
              <FiCalendar size={23} />
            </div>

            <h2 className="text-xl font-bold">My Bookings</h2>
            <p className="text-gray-500 text-sm mt-2">
              View and manage your upcoming stays.
            </p>

            <p className="text-3xl font-bold mt-5">0</p>
            <p className="text-gray-400 text-xs">Total bookings</p>
          </div>

          <div className="bg-white p-7 rounded-2xl shadow-sm border">
            <div className="w-12 h-12 bg-pink-100 text-pink-700 rounded-xl flex items-center justify-center mb-5">
              <FiHeart size={23} />
            </div>

            <h2 className="text-xl font-bold">Saved Properties</h2>
            <p className="text-gray-500 text-sm mt-2">
              Find the places you've saved for later.
            </p>

            <p className="text-3xl font-bold mt-5">0</p>
            <p className="text-gray-400 text-xs">Saved stays</p>
          </div>

          <div className="bg-white p-7 rounded-2xl shadow-sm border">
            <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mb-5">
              <FiUser size={23} />
            </div>

            <h2 className="text-xl font-bold">My Profile</h2>
            <p className="text-gray-500 text-sm mt-2">
              Manage your personal information.
            </p>

            <p className="text-sm font-semibold mt-5 text-emerald-800">
              View Profile →
            </p>
          </div>

        </div>

        {/* Explore section */}
        <div className="mt-12 bg-emerald-900 rounded-3xl p-8 md:p-12 text-white flex flex-col md:flex-row justify-between items-center gap-8">

          <div>
            <h2 className="text-2xl md:text-3xl font-bold">
              Ready for your next adventure?
            </h2>

            <p className="text-emerald-100 mt-3">
              Discover beautiful destinations and comfortable stays.
            </p>
          </div>

          <Link
            to="/"
            className="bg-white text-emerald-900 px-7 py-4 rounded-xl font-bold hover:bg-emerald-50 transition"
          >
            Explore Properties
          </Link>

        </div>

        {/* Account section */}
        <div className="mt-10 bg-white rounded-2xl border p-7">

          <h2 className="text-xl font-bold mb-5">
            Account Settings
          </h2>

          <div className="flex flex-col sm:flex-row gap-5">

            <div className="flex items-center gap-3 text-gray-600">
              <FiSettings />
              Account preferences
            </div>

            <button className="flex items-center gap-3 text-red-600 font-semibold">
              <FiLogOut />
              Logout
            </button>

          </div>

        </div>

      </div>
    </div>
  )
}

export default Dashboard
