/**
 * "Skip to main content": the first Tab stop on every page. It is invisible until it gets
 * keyboard focus, then lets keyboard and screen-reader users jump past the navigation.
 */
export default function SkipLink() {
  const skipToMain = (event) => {
    event.preventDefault();
    const main = document.getElementById("main-content") || document.querySelector("main");
    if (!main) return;
    main.setAttribute("tabindex", "-1"); // lets a non-interactive element receive focus
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: "start" });
  };

  return (
    <a
      href="#main-content"
      onClick={skipToMain}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-lg focus:bg-indigo-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
    >
      Skip to main content
    </a>
  );
}
