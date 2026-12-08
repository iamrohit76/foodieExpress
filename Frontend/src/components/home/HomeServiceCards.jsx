import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const services = [
  {
    title: "FOOD DELIVERY",
    subtitle: "Delicious meals from restaurants",
    offer: "UPTO 60% OFF",
    image: "/assets/home/service-burger.jpg",
    alt: "Juicy burger with fresh toppings",
    to: "/foods",
  },
  {
    title: "GROCERY DELIVERY",
    subtitle: "Fresh groceries at your doorstep",
    offer: "FRESH & FAST",
    image: "/assets/home/hero-produce.jpg",
    alt: "Fresh vegetables arranged at a grocery market",
    to: "/foods",
  },
  {
    title: "EXPLORE RESTAURANTS",
    subtitle: "Discover the best restaurants",
    offer: "BEST PLACES NEAR YOU",
    image: "/assets/home/service-restaurant.jpg",
    alt: "Warmly lit restaurant dining room",
    to: "/restaurants",
  },
];

function HomeServiceCards() {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-0 sm:grid-cols-2 sm:px-2 xl:grid-cols-3">
      {services.map((service, index) => (
        <Link
          key={service.title}
          to={service.to}
          aria-label={`${service.title}: ${service.subtitle}`}
          className="group relative flex min-h-[245px] overflow-hidden rounded-[1.75rem] bg-white p-6 text-left text-gray-900 shadow-[0_18px_50px_rgba(111,47,0,0.2)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(111,47,0,0.28)] sm:min-h-[260px] sm:p-7"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="absolute bottom-0 right-0 top-[22%] w-[58%] overflow-hidden rounded-tl-[5rem]">
            <img
              src={service.image}
              alt={service.alt}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/50 to-transparent" />
          </div>

          <div className="relative z-10 flex max-w-[70%] flex-col items-start">
            <h2 className="text-xl font-black leading-tight tracking-tight text-gray-900 sm:text-2xl">
              {service.title}
            </h2>
            <p className="mt-2 max-w-[14rem] text-sm leading-6 text-gray-600">
              {service.subtitle}
            </p>
            <span className="mt-4 inline-flex rounded-full bg-orange-50 px-3 py-1.5 text-[0.65rem] font-extrabold tracking-[0.08em] text-[#E85D04] sm:text-xs">
              {service.offer}
            </span>
            <span className="mt-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FC8019] text-white shadow-md transition duration-300 group-hover:translate-x-1 group-hover:bg-[#FF5A00] group-hover:shadow-lg">
              <ArrowUpRight size={21} aria-hidden="true" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default HomeServiceCards;
