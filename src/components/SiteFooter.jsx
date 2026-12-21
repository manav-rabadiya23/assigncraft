import { Link } from "react-router-dom";
import { PORTFOLIO_URL, ORGANIZATION_NAME } from "../constants/defaults";

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-6">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
          <div className="grid md:grid-cols-2">
            <div className="flex items-center gap-4 border-b border-slate-200 p-4 md:border-b-0 md:border-r">
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0"
              >
                <img
                  src="/manav-rabadiya.webp"
                  alt="Manav Rabadiya"
                  className="h-16 w-16 rounded-xl border-2 border-white object-cover shadow-md"
                />
              </a>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                  Developed By
                </p>
                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block text-base font-bold text-slate-900 hover:text-indigo-600"
                >
                  Manav Rabadiya
                </a>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  BCA Student and Frontend Developer
                </p>
                <a
                  href={PORTFOLIO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  View Portfolio &rarr;
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4">
              <a href="/" className="shrink-0">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full">
                  <img
                    src="/assigncraft-logo.webp"
                    alt="AssignCraft"
                    className="h-full w-full object-cover"
                  />
                </div>
              </a>
              <div className="min-w-0">
                <p className="whitespace-nowrap font-poppins text-[21px] font-bold tracking-[-0.3px] sm:text-[25px]">
                  <span className="text-slate-900">Assign</span>
                  <span className="text-indigo-600">Craft</span>
                </p>

                <p className="whitespace-nowrap text-[10px] font-semibold italic tracking-wide text-slate-500 sm:text-sm">
                  From Questions to Document
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] leading-5 text-slate-500">
          &copy; {new Date().getFullYear()} {ORGANIZATION_NAME} &middot;
          Developed by Manav Rabadiya &middot;{" "}
          <Link
            to="/about#contact"
            className="font-semibold text-indigo-600 underline underline-offset-2 hover:text-indigo-800"
          >
            Report a problem
          </Link>
        </p>
      </div>
    </footer>
  );
}
