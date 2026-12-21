
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiMenu, FiX, FiLogOut } from 'react-icons/fi'

import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

function Navbar() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [role, setRole] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)

      if (currentUser) {
        try {
          const userRef = doc(db, 'users', currentUser.uid)
          const userSnapshot = await getDoc(userRef)

          if (userSnapshot.exists()) {
            setRole(userSnapshot.data().role || 'user')
          } else {
            setRole('user')
          }
        } catch (error) {
          console.error('Unable to fetch user role:', error)
          setRole('user')
        }
      } else {
        setRole('')
      }
    })

    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setMenuOpen(false)
      navigate('/', { replace: true })
    } catch (error) {
      console.error('Logout error:', error)
      alert('Unable to log out. Please try again.')
    }
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="text-2xl font-extrabold tracking-tight text-emerald-900"
        >
          roam<span className="text-amber-500">ly.</span>
        </Link>

        {/* Desktop Navigation */}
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

        {/* Desktop Account Links */}
        <div className="hidden items-center gap-5 md:flex">

          <Link
            to="/host"
            className="text-sm font-semibold text-gray-700 hover:text-emerald-800"
          >
            Become a host
          </Link>

          {user ? (
            <>
              {role === 'admin' ? (
                <Link
                  to="/admin"
                  className="text-sm font-semibold text-emerald-900 hover:text-emerald-700"
                >
                  Admin Dashboard
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="text-sm font-semibold text-gray-700 hover:text-emerald-800"
                >
                  My Dashboard
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <FiLogOut />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-gray-700 hover:text-emerald-800"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="rounded-full bg-emerald-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Sign up
              </Link>
            </>
          )}

        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl text-emerald-900 md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-5 md:hidden">
          <div className="flex flex-col gap-5 text-sm font-medium text-gray-700">

            <Link to="/stays" onClick={closeMenu}>
              Find Stays
            </Link>

            <Link to="/experiences" onClick={closeMenu}>
              Experiences
            </Link>

            <Link to="/destinations" onClick={closeMenu}>
              Destinations
            </Link>

            <Link to="/host" onClick={closeMenu}>
              Become a host
            </Link>

            <div className="border-t border-gray-100 pt-5">
              {user ? (
                <div className="flex flex-col gap-5">

                  {role === 'admin' ? (
                    <Link
                      to="/admin"
                      onClick={closeMenu}
                      className="font-semibold text-emerald-900"
                    >
                      Admin Dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      onClick={closeMenu}
                      className="font-semibold text-emerald-900"
                    >
                      My Dashboard
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-left font-semibold text-red-600"
                  >
                    <FiLogOut />
                    Logout
                  </button>

                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  <Link to="/login" onClick={closeMenu}>
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="font-semibold text-emerald-900"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
