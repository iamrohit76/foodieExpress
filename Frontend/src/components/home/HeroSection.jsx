import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import SearchBar from "../common/SearchBar";
import HomeServiceCards from "./HomeServiceCards";

function HeroSection() {
  return (
    <section className="relative z-20 isolate overflow-visible bg-[linear-gradient(125deg,#FC8019_0%,#FF6A16_52%,#FF5A00_100%)] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-0 h-80 w-80 rounded-full bg-white/10 blur-3xl sm:h-[28rem] sm:w-[28rem]" />
        <div className="absolute -right-24 top-32 h-96 w-96 rounded-full bg-[#FFB35C]/30 blur-3xl" />

        <div className="home-food-float absolute -left-44 top-20 hidden h-[25rem] w-[25rem] overflow-hidden rounded-full border-[10px] border-white/20 shadow-2xl lg:block">
          <img
            src="/assets/home/hero-produce.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="home-food-float home-food-float-slow absolute left-[4%] top-[21rem] hidden h-32 w-32 overflow-hidden rounded-full border-[7px] border-white/25 shadow-xl lg:block">
          <img
            src="/assets/home/hero-salad.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="home-food-float home-food-float-slow absolute -right-44 top-16 hidden h-[26rem] w-[26rem] overflow-hidden rounded-full border-[10px] border-white/20 shadow-2xl lg:block">
          <img
            src="/assets/home/hero-biryani.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="home-food-float absolute right-[5%] top-44 hidden h-32 w-32 overflow-hidden rounded-full border-[7px] border-white/25 shadow-xl lg:block">
          <img
            src="/assets/home/hero-pizza.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="home-food-float home-food-float-slow absolute right-[7%] top-[25rem] hidden h-28 w-28 overflow-hidden rounded-full border-[7px] border-white/25 shadow-xl lg:block">
          <img
            src="/assets/home/hero-sushi.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-14 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-10 lg:pt-24">
        <div className="home-fade-up relative z-30 mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-sm backdrop-blur-sm sm:text-sm">
            <Sparkles size={16} aria-hidden="true" />
            Good food, better days
          </span>

          <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl">
            Order delicious food.
            <span className="mt-2 block text-orange-50">
              Discover your favourite restaurants!
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-orange-50/95 sm:text-lg sm:leading-8">
            Discover amazing food from the best restaurants near you. Fresh
            food, delivered right to your doorstep.
          </p>

          <div className="mx-auto mt-8 max-w-2xl">
            <SearchBar placeholder="Search for restaurants, food or dishes..." />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm font-semibold text-white/95">
            <Link
              to="/foods"
              className="inline-flex items-center gap-2 transition-colors hover:text-white"
            >
              Explore the menu
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 transition-colors hover:text-white"
            >
              Discover restaurants
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-12 sm:mt-16">
          <HomeServiceCards />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
