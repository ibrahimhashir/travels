
import { FiArrowRight } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import Navbar from '../Components/Navbar'
import experiences from '../Data/Experiences'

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
