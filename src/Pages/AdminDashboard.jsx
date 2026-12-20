
import React from 'react'
import {
  FiHome,
  FiUsers,
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiTrendingUp,
  FiArrowUpRight,
  FiCheckCircle,
  FiClock,
  FiMenu
} from 'react-icons/fi'

function AdminDashboard() {
  const stats = [
    {
      title: 'Total Users',
      value: '120',
      icon: <FiUsers />,
      change: '+12%'
    },
    {
      title: 'Properties',
      value: '48',
      icon: <FiHome />,
      change: '+8%'
    },
    {
      title: 'Total Bookings',
      value: '86',
      icon: <FiCalendar />,
      change: '+18%'
    },
    {
      title: 'Demo Revenue',
      value: '₦2.4M',
      icon: <FiCreditCard />,
      change: '+15%'
    }
  ]

  const bookings = [
    {
      id: 'RML001',
      guest: 'John Smith',
      property: 'Luxury Modern Apartment',
      amount: '₦150,000',
      status: 'Paid'
    },
    {
      id: 'RML002',
      guest: 'Sarah Johnson',
      property: 'Serene Private Villa',
      amount: '₦250,000',
      status: 'Pending'
    },
    {
      id: 'RML003',
      guest: 'David Brown',
      property: 'Cozy Waterfront Retreat',
      amount: '₦180,000',
      status: 'Paid'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col p-6">

        <h1 className="text-3xl font-bold text-emerald-900 mb-10">
          roamly<span className="text-amber-500">.</span>
        </h1>

        <p className="text-xs text-gray-400 font-semibold mb-4">
          ADMIN MENU
        </p>

        <nav className="space-y-2">
          <a href="#overview" className="flex items-center gap-3 bg-emerald-50 text-emerald-900 rounded-xl px-4 py-3 font-semibold">
            <FiHome /> Overview
          </a>

          <a href="#bookings" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiCalendar /> Bookings
          </a>

          <a href="#properties" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiMapPin /> Properties
          </a>

          <a href="#payments" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiCreditCard /> Payments
          </a>

          <a href="#users" className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 rounded-xl px-4 py-3">
            <FiUsers /> Users
          </a>
        </nav>

        <div className="mt-auto bg-emerald-50 rounded-2xl p-4">
          <p className="text-sm font-semibold text-emerald-900">
            Roamly Admin
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Demo management panel
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8">

        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              Dashboard Overview
            </h2>
            <p className="text-gray-500 mt-1">
              Welcome to your Roamly admin dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-gray-500">
              Admin
            </span>
            <div className="w-11 h-11 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold">
              A
            </div>
          </div>
        </header>

        {/* Demo Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-7">
          <p className="text-sm text-amber-800 font-medium">
            Demo Mode: All dashboard figures and transactions are sample data.
          </p>
        </div>

        {/* Statistics */}
        <section id="overview" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">

          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
              <div className="flex justify-between items-center">
                <div className="w-11 h-11 bg-emerald-50 text-emerald-900 rounded-xl flex items-center justify-center text-xl">
                  {stat.icon}
                </div>

                <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                  {stat.change}
                </span>
              </div>

              <p className="text-sm text-gray-500 mt-5">
                {stat.title}
              </p>

              <h3 className="text-2xl font-bold text-gray-900 mt-1">
                {stat.value}
              </h3>
            </div>
          ))}

        </section>

        {/* Recent Bookings */}
        <section id="bookings" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

          <div className="p-5 md:p-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Recent Bookings
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Latest booking activity on Roamly.
              </p>
            </div>

            <button className="text-sm font-semibold text-emerald-900">
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[650px]">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-6 py-4">Booking ID</th>
                  <th className="px-6 py-4">Guest</th>
                  <th className="px-6 py-4">Property</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-t border-gray-100">
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                      {booking.id}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {booking.guest}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {booking.property}
                    </td>

                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                      {booking.amount}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                        booking.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </section>

        <p className="text-center text-xs text-gray-400 mt-8">
          © 2026 Roamly. Admin Demo Dashboard.
        </p>

      </main>
    </div>
  )
}

export default AdminDashboard
