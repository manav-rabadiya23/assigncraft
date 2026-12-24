import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaWifi,
  FaTimes,
  FaCheckCircle,
  FaSyncAlt,
  FaHome,
  FaGlobe,
  FaShieldAlt,
  FaCheck,
} from "react-icons/fa";

import SEO from "../components/SEO";
import Header from "../components/Header";
import SiteFooter from "../components/SiteFooter";

const helpfulCards = [
  {
    title: "Check Your Wi-Fi",
    description: "Make sure your Wi-Fi or mobile data is enabled.",
    icon: FaWifi,
  },
  {
    title: "Check Your Connection",
    description: "Verify that your router or network is working properly.",
    icon: FaGlobe,
  },
  {
    title: "Try Again",
    description: "Once your connection is restored, try again.",
    icon: FaSyncAlt,
  },
  {
    title: "Keep Your Work Safe",
    description: "Avoid refreshing or closing the page if you have unsaved work.",
    icon: FaShieldAlt,
  },
];

export default function OfflinePage() {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [isChecking, setIsChecking] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setMessage("");
    };

    const handleOffline = () => {
      setIsOnline(false);
      setMessage("");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const checkConnection = async () => {
    if (isChecking) return;

    setMessage("");

    if (!navigator.onLine) {
      setIsOnline(false);
      setMessage(
        "Still offline. Please check your internet connection and try again.",
      );
      return;
    }

    setIsChecking(true);

    try {
      const response = await fetch("/robots.txt", {
        cache: "no-store",
        credentials: "omit",
      });

      if (!navigator.onLine) {
        throw new Error("The browser reports that the connection is offline.");
      }

      if (response.ok) {
        setIsOnline(true);
      } else {
        setIsOnline(false);
        setMessage(
          "Still offline. Please check your internet connection and try again.",
        );
      }
    } catch {
      setIsOnline(false);
      setMessage(
        "Still offline. Please check your internet connection and try again.",
      );
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <>
      <SEO
        title="No Internet Connection - AssignCraft"
        description="AssignCraft is currently offline."
        robots="noindex, follow"
        path="/offline"
      />

      <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-950">
        <Header />

        <main id="main-content">
          <section className="relative overflow-hidden border-b border-slate-200 bg-white">
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-100/70 blur-3xl" />
            <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

            <div className="relative mx-auto max-w-5xl px-4 py-14 text-center sm:py-20">
              {isOnline ? (
                <>
                  <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-800">
                    <FaCheckCircle aria-hidden="true" />
                    Connection restored
                  </div>

                  <div
                    aria-hidden="true"
                    className="mx-auto mt-7 flex h-32 w-32 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-600 shadow-[0_20px_50px_rgba(16,185,129,0.16)] sm:h-40 sm:w-40"
                  >
                    <FaWifi className="text-5xl sm:text-6xl" />
                  </div>

                  <h1 className="mt-7 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                    You're back online!
                  </h1>

                  <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                    Your internet connection has been restored. You can
                    continue using AssignCraft.
                  </p>
                </>
              ) : (
                <>
                  <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-amber-800">
                    <FaWifi aria-hidden="true" />
                    You're currently offline
                  </div>

                  <div
                    aria-label="Disconnected Wi-Fi illustration"
                    role="img"
                    className="relative mx-auto mt-7 flex h-32 w-32 items-center justify-center rounded-full border border-indigo-100 bg-white text-indigo-600 shadow-[0_20px_50px_rgba(79,70,229,0.12)] sm:h-40 sm:w-40"
                  >
                    <FaWifi
                      aria-hidden="true"
                      className="text-5xl sm:text-6xl"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -right-1 -top-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-slate-700 text-white shadow-md"
                    >
                      <FaTimes className="text-sm" />
                    </div>
                  </div>

                  <h1 className="mt-7 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                    No Internet Connection
                  </h1>

                  <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                    It looks like your internet connection has been interrupted.
                    Don't worry, your AssignCraft experience will be ready as
                    soon as you're back online.
                  </p>
                </>
              )}

              {message && (
                <p
                  role="status"
                  className="mx-auto mt-5 max-w-xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900"
                >
                  {message}
                </p>
              )}

              <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {isOnline ? (
                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 sm:w-auto"
                  >
                    <FaCheck aria-hidden="true" />
                    Continue to AssignCraft
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={checkConnection}
                      disabled={isChecking}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 sm:w-auto"
                    >
                      <FaSyncAlt
                        aria-hidden="true"
                        className={isChecking ? "animate-spin" : ""}
                      />
                      {isChecking ? "Checking..." : "Try Again"}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate("/")}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-indigo-200 bg-white px-6 py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-indigo-400 hover:text-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 sm:w-auto"
                    >
                      <FaHome aria-hidden="true" />
                      Go to Home
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          <section
            aria-label="Offline troubleshooting"
            className="mx-auto max-w-6xl px-4 py-14 sm:py-16"
          >
            <h2 className="text-center text-2xl font-black text-slate-950 sm:text-3xl">
              Here are a few things you can try
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {helpfulCards.map((card) => {
                const Icon = card.icon;

                return (
                  <article
                    key={card.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <Icon aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-black text-slate-950">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {card.description}
                    </p>
                  </article>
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
