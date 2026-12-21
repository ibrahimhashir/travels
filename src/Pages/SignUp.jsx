
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  FiUser,
  FiMail,
  FiLock,
  FiArrowRight,
  FiEye,
  FiEyeOff,
} from 'react-icons/fi'

import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'

import {
  doc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { auth, db } from '../firebase/config'

const SignUp = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      )

      const user = userCredential.user

      await updateProfile(user, {
        displayName: formData.name.trim(),
      })

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: formData.name.trim(),
        email: user.email,
        role: 'user',
        createdAt: serverTimestamp(),
      })

      alert('Account created successfully!')

      const pendingState = location.state || {}

      if (pendingState.stayBooking) {
        navigate(
          pendingState.from ||
          `/stays/${pendingState.stayBooking.propertyId}`,
          {
            replace: true,
            state: {
              stayBooking: pendingState.stayBooking,
            },
          }
        )
      } else if (pendingState.bookExperienceId) {
        navigate(
          pendingState.from ||
          `/experiences/${pendingState.bookExperienceId}`,
          {
            replace: true,
            state: {
              bookExperienceId: pendingState.bookExperienceId,
            },
          }
        )
      } else {
        navigate('/dashboard', { replace: true })
      }

    } catch (error) {
      console.error('Sign up error:', error)

      if (error.code === 'auth/email-already-in-use') {
        alert('An account with this email already exists. Please login instead.')
      } else if (error.code === 'auth/invalid-email') {
        alert('Please enter a valid email address.')
      } else if (error.code === 'auth/weak-password') {
        alert('Your password must be at least 6 characters.')
      } else if (error.code === 'permission-denied') {
        alert(
          'Your account was created, but your profile could not be saved. Please contact the administrator.'
        )
      } else {
        alert('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-white">

      <div className="hidden md:block relative">
        <img
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200"
          alt="Beautiful holiday apartment"
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-12 text-white">
          <h1 className="text-5xl font-bold leading-tight">
            Your next adventure starts here.
          </h1>

          <p className="mt-4 text-lg">
            Discover beautiful places and create unforgettable memories with Roamly.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <Link to="/" className="text-3xl font-extrabold text-emerald-800">
            roamly.
          </Link>

          <h2 className="text-3xl font-bold mt-10 mb-2">
            Create your account
          </h2>

          <p className="text-gray-500 mb-8">
            Join Roamly and start exploring amazing stays.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold mb-2">
                Full Name
              </label>

              <div className="flex items-center border rounded-xl px-4">
                <FiUser className="text-gray-400" />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full p-4 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Email Address
              </label>

              <div className="flex items-center border rounded-xl px-4">
                <FiMail className="text-gray-400" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full p-4 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>

              <div className="flex items-center border rounded-xl px-4">
                <FiLock className="text-gray-400" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  minLength="6"
                  required
                  className="w-full p-4 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-emerald-800"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-900 transition disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <FiArrowRight />}
            </button>

          </form>

          <p className="text-center text-gray-500 mt-7">
            Already have an account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="text-emerald-800 font-bold"
            >
              Login
            </Link>
          </p>

          <p className="text-center text-sm text-gray-400 mt-8">
            © 2026 Roamly. All rights reserved.
          </p>

        </div>
      </div>
    </div>
  )
}

export default SignUp
