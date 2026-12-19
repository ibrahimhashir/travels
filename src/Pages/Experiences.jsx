
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import Navbar from '../Components/Navbar'

export const experiences = [
  {
    id: 1,
    title: 'Explore Lagos Nightlife',
    location: 'Lagos, Nigeria',
    duration: '4 hours',
    price: '₦35,000',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900',
  },
  {
    id: 2,
    title: 'African Food Experience',
    location: 'Abuja, Nigeria',
    duration: '3 hours',
    price: '₦25,000',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=900',
  },
  {
    id: 3,
    title: 'Nature & Adventure Tour',
    location: 'Port Harcourt, Nigeria',
    duration: '6 hours',
    price: '₦55,000',
    image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900',
  },
  {
    id: 4,
    title: 'Beach Relaxation',
    location: 'Lagos, Nigeria',
    duration: '5 hours',
    price: '₦30,000',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900',
  },
  {
    id: 5,
    title: 'Desert Safari Adventure',
    location: 'Abuja, Nigeria',
    duration: '5 hours',
    price: '₦75,000',
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900',
  },
  {
    id: 6,
    title: 'City & Cultural Tour',
    location: 'Abuja, Nigeria',
    duration: '4 hours',
    price: '₦40,000',
    image: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900',
  },
  {
    id: 7,
    title: 'Luxury Boat Cruise',
    location: 'Port Harcourt, Nigeria',
    duration: '2 hours',
    price: '₦60,000',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900',
  },
  {
    id: 8,
    title: 'Mountain Hiking',
    location: 'Oyo, Nigeria',
    duration: '5 hours',
    price: '₦45,000',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900',
  },
  {
    id: 9,
    title: 'Traditional Market Tour',
    location: 'Oyo, Nigeria',
    duration: '3 hours',
    price: '₦20,000',
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=900',
  },
  {
    id: 10,
    title: 'Waterfall Adventure',
    location: 'Oyo, Nigeria',
    duration: '6 hours',
    price: '₦35,000',
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900',
  },
  {
    id: 11,
    title: 'Sunset Experience',
    location: 'Lagos, Nigeria',
    duration: '4 hours',
    price: '₦65,000',
    image: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=900',
  },
  {
    id: 12,
    title: 'Nature & Wildlife Tour',
    location: 'Port Harcourt, Nigeria',
    duration: '5 hours',
    price: '₦80,000',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=900',
  },
]

function Experiences() {
  return (
    <>
      <Navbar />

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-emerald-700">
            More than just a stay
          </p>

          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Unforgettable experiences
          </h2>

          <p className="mt-3 text-gray-500">
            Discover local adventures, culture, food and more.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {experiences.map((experience) => (
            <div
              key={experience.id}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:shadow-xl"
            >
              <div className="h-60 overflow-hidden">
                <img
                  src={experience.image}
                  alt={experience.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-5">
                <p className="text-sm text-gray-500">
                  {experience.location}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {experience.title}
                </h3>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-xs text-gray-500">
                      {experience.duration}
                    </p>

                    <p className="mt-1 font-extrabold text-emerald-900">
                      {experience.price}
                      <span className="text-xs font-normal text-gray-500">
                        {' '} / person
                      </span>
                    </p>
                  </div>

                  <Link
                    to={`/experiences/${experience.id}`}
                    aria-label={`View ${experience.title}`}
                    className="rounded-full bg-emerald-50 p-3 text-emerald-900 transition hover:bg-emerald-900 hover:text-white"
                  >
                    <FiArrowRight />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default Experiences
