
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'
import Navbar from '../Components/Navbar'

const destinations = [
  {
    name: 'Lagos',
    country: 'Nigeria',
    stays: '120+ stays',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=700',
  },
  {
    name: 'Abuja',
    country: 'Nigeria',
    stays: '85+ stays',
    image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=700',
  },
  {
    name: 'Cape Town',
    country: 'South Africa',
    stays: '200+ stays',
    image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=700',
  },
  {
    name: 'Dubai',
    country: 'United Arab Emirates',
    stays: '300+ stays',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=700',
  },
]

function Destinations() {
  return (
    <>
      <Navbar />

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-700">
              Explore the world
            </p>

            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Popular destinations
            </h2>

            <p className="mt-3 text-gray-500">
              Find your next favourite place to explore.
            </p>
          </div>

          <div className="hidden items-center gap-2 font-semibold text-emerald-800 md:flex">
            View all <FiArrowRight />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {destinations.map((destination) => (
            <div key={destination.name} className="group cursor-pointer">
              <div className="relative h-64 overflow-hidden rounded-2xl md:h-80">
                <img
                  src={destination.image}
                  alt={destination.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 text-white">
                  <h3 className="text-xl font-bold">
                    {destination.name}
                  </h3>

                  <p className="mt-1 text-sm text-white/80">
                    {destination.stays}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default Destinations
