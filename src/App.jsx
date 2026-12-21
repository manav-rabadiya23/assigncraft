import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";

import HomePage from "./pages/HomePage";
import VerificationPopup from "./components/VerificationPopup";
import ScrollToTop from "./components/ScrollToTop";

// Secondary pages are lazy loaded so the home page does not download them up front.
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const WhyAssignCraftPage = lazy(() => import("./pages/WhyAssignCraftPage"));
const FeaturesPage = lazy(() => import("./pages/FeaturesPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));

// Python-specific tools live in src/python and are loaded only when opened.
const ContinueAssignmentPage = lazy(
  () => import("./python/pages/ContinueAssignmentPage"),
);
const JupyterToolsPage = lazy(() => import("./python/pages/JupyterToolsPage"));

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <VerificationPopup />

        <Suspense
          fallback={
            <div className="p-8 text-center text-slate-500">Loading...</div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/continue-assignment"
              element={<ContinueAssignmentPage />}
            />
            <Route path="/jupyter-tools" element={<JupyterToolsPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/why-assigncraft" element={<WhyAssignCraftPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/about" element={<AboutPage />} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
