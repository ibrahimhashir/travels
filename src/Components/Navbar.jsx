
import React from 'react'
import { Link } from 'react-router-dom'
import { FiMenu } from 'react-icons/fi'

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

        <Link to="/" className="text-2xl font-extrabold tracking-tight text-emerald-900">
          roam<span className="text-amber-500">ly.</span>
        </Link>

        <div className="hidden items-center gap-9 text-sm font-medium text-gray-600 md:flex">
          <Link to="/stays" className="transition hover:text-emerald-800">
            Find Stays
          </Link>

          <Link to="/experiences" className="transition hover:text-emerald-800">
            Experiences
          </Link>

          <Link to="/destinations" className="transition hover:text-emerald-800">
            Destinations
          </Link>
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            to="/host"
            className="text-sm font-semibold text-gray-700 transition hover:text-emerald-800"
          >
            Become a host
          </Link>

          <Link
            to="/signup"
            className="rounded-full bg-emerald-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Sign up
          </Link>
        </div>

        <button
          className="text-2xl text-emerald-900 md:hidden"
          aria-label="Open menu"
        >
          <FiMenu />
        </button>

      </div>
    </nav>
  )
}

export default Navbar
