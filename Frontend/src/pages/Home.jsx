
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import HeroSection from "../components/home/HeroSection";
import CategorySection from "../components/food/CategorySection";
import PopularFoods from "../components/food/PopularFoods";
import PopularRestaurants from "../components/restaurant/PopularRestaurants";
import WhyChooseSection from "../components/home/WhyChooseSection";

function Home() {
  return (
    <>
      {/* Navbar */}
      <Navbar />

      <main>
        {/* Hero Section */}
        <HeroSection />

        {/* Food Categories */}
        <CategorySection />

        {/* Popular Foods from MongoDB */}
        <PopularFoods />

        {/* Popular Restaurants from MongoDB */}
        <PopularRestaurants />

        <WhyChooseSection />
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}

export default Home;
