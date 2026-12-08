import { Banknote, Bike, Leaf } from "lucide-react";

const benefits = [
  {
    title: "Fast delivery",
    description:
      "From the kitchen to your door, we make sure your favourites arrive fresh and right on time.",
    icon: Bike,
  },
  {
    title: "Fresh & delicious",
    description:
      "Discover carefully prepared meals made with quality ingredients from restaurants you love.",
    icon: Leaf,
  },
  {
    title: "Pay your way",
    description:
      "Enjoy a simple, convenient checkout with cash on delivery available for your order.",
    icon: Banknote,
  },
];

function WhyChooseSection() {
  return (
    <section className="bg-[#FFF9F3] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#E85D04]">
            Made for your cravings
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-gray-900 sm:text-4xl">
            Why choose FoodieExpress?
          </h2>
          <p className="mt-4 text-base leading-7 text-gray-600">
            Great food, a smooth ordering experience, and little reasons to
            look forward to every meal.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {benefits.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="rounded-3xl border border-orange-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#FF5A00] text-white shadow-md shadow-orange-200">
                <Icon size={26} strokeWidth={2.2} aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-gray-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseSection;
