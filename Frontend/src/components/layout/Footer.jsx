import { ArrowUpRight, Clock3, Mail, Phone, Sparkles, Utensils } from "lucide-react";
import { Link } from "react-router-dom";

const currentYear = new Date().getFullYear();

const exploreLinks = [
  { label: "Home", to: "/" },
  { label: "Explore Foods", to: "/foods" },
  { label: "Restaurants", to: "/restaurants" },
  { label: "My Orders", to: "/my-orders" },
];

const supportLinks = [
  { label: "Delivery Information", to: "/restaurants" },
  {
    label: "Return & Refund Policy",
    to: "mailto:support@foodieexpress.com?subject=Return%20and%20refund%20query",
    external: true,
  },
  { label: "Payment Methods", to: "/checkout" },
  { label: "Track Your Order", to: "/track-order" },
];

function FooterLink({ label, to, external = false }) {
  const className =
    "group inline-flex items-center gap-1.5 text-sm text-stone-400 transition-colors duration-200 hover:text-orange-300";
  const content = (
    <>
      <span>{label}</span>
      <ArrowUpRight
        aria-hidden="true"
        size={14}
        className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
      />
    </>
  );

  return external ? (
    <a className={className} href={to}>
      {content}
    </a>
  ) : (
    <Link className={className} to={to}>
      {content}
    </Link>
  );
}

function Footer() {
  return (
    <footer className="relative isolate mt-12 overflow-hidden bg-[#fffaf5] px-4 pb-5 pt-8 sm:px-6 lg:px-8">
      <div className="footer-shell relative mx-auto max-w-[1440px] overflow-hidden rounded-[2rem] border border-white/10 text-white shadow-[0_24px_80px_rgba(53,28,12,0.2)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -left-24 -top-32 h-80 w-80 rounded-full bg-orange-500/15 blur-[100px]" />
          <div className="absolute -right-20 top-0 h-72 w-72 rounded-full bg-amber-400/10 blur-[110px]" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-300/50 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pb-7 pt-10 sm:px-10 sm:pt-14 lg:px-12">
          <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8 lg:pb-12">
            <div className="min-w-0">
              <Link to="/" className="group inline-flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 shadow-[0_8px_28px_rgba(249,115,22,0.35)] ring-1 ring-white/20 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
                  <Utensils aria-hidden="true" size={23} className="text-white" />
                </span>
                <span className="text-xl font-bold tracking-tight sm:text-2xl">
                  Foodie<span className="text-orange-400">Express</span>
                </span>
              </Link>

              <p className="mt-5 max-w-sm text-sm leading-7 text-stone-300">
                Delivering happiness with delicious food from your favorite
                restaurants. Fresh meals, fast delivery and great taste at your
                doorstep.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-stone-200 shadow-inner shadow-white/5 backdrop-blur-md">
                <Sparkles aria-hidden="true" size={15} className="text-orange-300" />
                <span>Freshly made. Happily delivered.</span>
              </div>
            </div>

            <nav aria-label="Explore">
              <h3 className="mb-4 text-sm font-semibold text-white">Explore</h3>
              <ul className="space-y-3">
                {exploreLinks.map((link) => (
                  <li key={link.label}>
                    <FooterLink {...link} />
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Customer support">
              <h3 className="mb-4 text-sm font-semibold text-white">
                Customer Care
              </h3>
              <ul className="space-y-3">
                {supportLinks.map((link) => (
                  <li key={link.label}>
                    <FooterLink {...link} />
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h3 className="mb-4 text-sm font-semibold text-white">
                Get in touch
              </h3>
              <ul className="space-y-4 text-sm">
                <li>
                  <a
                    href="mailto:support@foodieexpress.com"
                    className="group flex items-start gap-3 text-stone-400 transition-colors hover:text-orange-300"
                  >
                    <Mail
                      aria-hidden="true"
                      size={17}
                      className="mt-0.5 shrink-0 text-orange-400"
                    />
                    <span className="break-all">support@foodieexpress.com</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+919876543210"
                    className="flex items-center gap-3 text-stone-400 transition-colors hover:text-orange-300"
                  >
                    <Phone
                      aria-hidden="true"
                      size={17}
                      className="shrink-0 text-orange-400"
                    />
                    <span>+91 7635039454</span>
                  </a>
                </li>
                <li className="flex items-center gap-3 text-stone-400">
                  <Clock3
                    aria-hidden="true"
                    size={17}
                    className="shrink-0 text-orange-400"
                  />
                  <span>Here for you, every day</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
            <p>
              © {currentYear} FoodieExpress. All rights reserved.
            </p>
            <p className="text-stone-400">
              Good food, good mood <span className="text-orange-400">♥</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
