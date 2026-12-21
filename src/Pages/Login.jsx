
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  FiMail,
  FiLock,
  FiArrowRight,
  FiEye,
  FiEyeOff,
} from 'react-icons/fi'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({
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

      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      )

      const user = userCredential.user

      const userDoc = await getDoc(doc(db, 'users', user.uid))

      if (!userDoc.exists()) {
        alert('User profile not found. Please contact the administrator.')
        return
      }

      const userData = userDoc.data()
      const pendingState = location.state || {}

      alert('Login successful!')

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
      }

      else if (pendingState.bookExperienceId) {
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
      }

      else if (pendingState.from) {
        navigate(pendingState.from, { replace: true })
      }

      else if (userData.role === 'admin') {
        navigate('/admin', { replace: true })
      }

      else {
        navigate('/dashboard', { replace: true })
      }

    } catch (error) {
      console.error('Login error:', error)

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password'
      ) {
        alert('Invalid email or password.')
      } else if (error.code === 'auth/invalid-email') {
        alert('Please enter a valid email address.')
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
          src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200"
          alt="Luxury holiday villa"
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-12 text-white">
          <h1 className="text-5xl font-bold leading-tight">
            Welcome back to your journey.
          </h1>

          <p className="mt-4 text-lg">
            Your favourite destinations and beautiful stays are waiting for you.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <Link to="/" className="text-3xl font-extrabold text-emerald-800">
            roamly.
          </Link>

          <h2 className="text-3xl font-bold mt-10 mb-2">
            Welcome back!
          </h2>

          <p className="text-gray-500 mb-8">
            Login to continue exploring with Roamly.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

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
                  placeholder="Enter your password"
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
              {loading ? 'Logging in...' : 'Login'}
              {!loading && <FiArrowRight />}
            </button>

          </form>

          <p className="text-center text-gray-500 mt-7">
            Don't have an account?{' '}
            <Link
              to="/signup"
              state={location.state}
              className="text-emerald-800 font-bold"
            >
              Sign Up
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

export default Login
