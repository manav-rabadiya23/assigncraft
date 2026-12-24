import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaCompass,
  FaArrowLeft,
  FaHome,
  FaInfoCircle,
  FaMagic,
  FaFileUpload,
  FaTasks,
  FaUsers,
  FaArrowRight,
} from "react-icons/fa";

import SEO from "../components/SEO";
import Header from "../components/Header";
import SiteFooter from "../components/SiteFooter";

const helpfulLinks = [
  {
    title: "How It Works",
    to: "/how-it-works",
    description: "Learn how to create an assignment.",
    icon: FaInfoCircle,
  },
  {
    title: "Features",
    to: "/features",
    description: "Explore AssignCraft's tools.",
    icon: FaMagic,
  },
  {
    title: "Merge Assignment",
    to: "/continue-assignment",
    description: "Continue and merge an assignment.",
    icon: FaFileUpload,
  },
  {
    title: "Jupyter Tools",
    to: "/jupyter-tools",
    description: "Use helpful Jupyter utilities.",
    icon: FaTasks,
  },
  {
    title: "About Us",
    to: "/about",
    description: "Meet the AssignCraft team.",
    icon: FaUsers,
  },
];

export default function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { key } = location;

  const visitorAddress =
    location.pathname.length > 80
      ? `${location.pathname.slice(0, 80)}...`
      : location.pathname;

  const handleGoBack = () => {
    if (key === "default") {
      navigate("/");
    } else {
      navigate(-1);
    }
  };

  return (
    <>
      <SEO
        title="Page Not Found - AssignCraft"
        description="The requested AssignCraft page could not be found."
        robots="noindex, follow"
        path={location.pathname}
      />

      <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-950">
        <Header />

        <main id="main-content">
          <section className="relative overflow-hidden border-b border-slate-200 bg-white">
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl" />
            <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

            <div className="relative mx-auto max-w-5xl px-4 py-14 text-center sm:py-20">
              <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-indigo-700">
                <FaCompass aria-hidden="true" />
                Error 404
              </div>

              <div
                aria-hidden="true"
                className="mt-3 text-7xl font-black tracking-tight text-indigo-600 sm:text-9xl"
              >
                404
              </div>

              <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
                Page not found
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                Sorry, we couldn't find the page you were looking for. It may
                have been moved, or the address may have a typo.
              </p>

              <code className="mx-auto mt-5 block max-w-full break-all rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                {visitorAddress}
              </code>

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 sm:w-auto"
                >
                  <FaHome aria-hidden="true" />
                  Go to Home
                </Link>

                <button
                  type="button"
                  onClick={handleGoBack}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 sm:w-auto"
                >
                  <FaArrowLeft aria-hidden="true" />
                  Go Back
                </button>
              </div>
            </div>
          </section>

          <section
            aria-label="Helpful pages"
            className="mx-auto max-w-6xl px-4 py-14 sm:py-16"
          >
            <h2 className="text-center text-2xl font-black text-slate-950 sm:text-3xl">
              Maybe one of these will help
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {helpfulLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                        <Icon aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-black text-slate-950">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {item.description}
                        </p>
                      </div>
                      <FaArrowRight
                        aria-hidden="true"
                        className="ml-auto mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </>
  );
}
