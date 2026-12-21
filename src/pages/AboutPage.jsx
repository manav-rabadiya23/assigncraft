import SEO from "../components/SEO";

import {
  FaCode,
  FaExternalLinkAlt,
  FaGlobe,
  FaGraduationCap,
  FaPhoneAlt,
  FaLightbulb,
  FaUser,
} from "react-icons/fa";

import ContactSection from "../components/ContactSection";
import Header from "../components/Header";
import SiteFooter from "../components/SiteFooter";
import { OWNER_PHONE_DISPLAY, OWNER_PHONE_LINK } from "../constants/contact";
import { PORTFOLIO_URL } from "../constants/defaults";

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About AssignCraft – Developed by Manav Rabadiya"
        description="Learn about AssignCraft, a student-focused assignment document generator developed by Manav Rabadiya to simplify question organization, document formatting and assignment preparation."
        path="/about"
        keywords="about AssignCraft, Manav Rabadiya, AssignCraft developer, assignment generator developer, student assignment tool"
        breadcrumbs={[
          {
            name: "Home",
            path: "/",
          },
          {
            name: "About AssignCraft",
            path: "/about",
          },
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "Person",
            "@id": "https://assigncraft.vercel.app/about#manav-rabadiya",
            name: "Manav Rabadiya",
            jobTitle: "Frontend Developer",
            url: "https://assigncraft.vercel.app/about",
            image: "https://assigncraft.vercel.app/manav-rabadiya.webp",
            worksFor: {
              "@id": "https://assigncraft.vercel.app/#organization",
            },
          },
        ]}
      />

      <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
        <Header />

        <main id="main-content">
          {/* Hero */}
          <section className="relative overflow-hidden bg-white">
            <div className="absolute left-1/2 top-0 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-100 blur-3xl" />

            <div className="relative mx-auto max-w-6xl px-4 py-16 text-center sm:py-20">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-violet-700">
                <FaLightbulb />
                About Us
              </div>

              <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                Built to Make Assignment Preparation Easier
              </h1>

              <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                AssignCraft is a student-focused assignment document generator
                created to reduce repetitive formatting and help students
                prepare structured assignment files faster.
              </p>
            </div>
          </section>

          {/* Developer + DEVLOKS */}
          <section className="mx-auto max-w-6xl px-4 py-14">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Manav */}
              <article className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-7 text-white">
                  <div className="flex items-center gap-4">
                    <img
                      src="/manav-rabadiya.webp"
                      alt="Manav Rabadiya"
                      className="h-24 w-24 rounded-3xl border-4 border-white/20 object-cover shadow-xl"
                    />

                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-indigo-100">
                        <FaUser />
                        Developed By
                      </div>

                      <h2 className="mt-2 text-2xl font-black">
                        Manav Rabadiya
                      </h2>

                      <p className="mt-1 text-sm text-indigo-100">
                        BCA Student • Frontend Developer
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-7">
                  <p className="text-sm leading-7 text-slate-600">
                    AssignCraft was developed as a student-focused tool to
                    simplify the repeated work involved in preparing assignment
                    documents from teacher-provided questions.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                      <FaGraduationCap />
                      BCA Student
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
                      <FaCode />
                      Web Development
                    </span>
                  </div>

                  <a
                    href={OWNER_PHONE_LINK}
                    className="mt-6 flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-indigo-300 hover:bg-indigo-50"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
                      <FaPhoneAlt aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Contact number
                      </span>
                      <span className="block text-base font-black text-slate-900">
                        {OWNER_PHONE_DISPLAY}
                      </span>
                    </span>
                  </a>

                  <a
                    href={PORTFOLIO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                  >
                    View Portfolio
                    <FaExternalLinkAlt className="text-xs" />
                  </a>
                </div>
              </article>

              {/* ORGANIZATION */}
              <article className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="bg-indigo-600 p-7 text-white">
                  <div className="flex items-center gap-4">
                    <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 p-4 shadow-xl">
                      <img
                        src="/assigncraft-logo.webp"
                        alt="AssignCraft Logo"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-indigo-100">
                        <FaGlobe />
                        Organization
                      </div>

                      <h2 className="mt-2 text-2xl font-black">AssignCraft</h2>

                      <p className="mt-1 text-sm text-indigo-100">
                        Smart PDF & Word Assignment Tool
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-7">
                  <p className="text-sm leading-7 text-slate-600">
                    AssignCraft is a student-focused assignment document
                    generator developed to simplify question organization,
                    document formatting and assignment preparation.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                      <FaGlobe />
                      Web Application
                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
                      <FaCode />
                      Open Source
                    </span>
                  </div>

                  <a
                    href="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                  >
                    Visit AssignCraft
                    <FaExternalLinkAlt className="text-xs" />
                  </a>
                </div>
              </article>
            </div>
          </section>
          <ContactSection />
        </main>

        <SiteFooter />
      </div>
    </>
  );
}
