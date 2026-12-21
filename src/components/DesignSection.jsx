import TextStyleSection from "./TextStyleSection";

export default function DesignSection({
  options,
  onChange,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-300/30 sm:p-8">
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-lg font-bold text-white">
          4
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Design
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Customize fonts, colors, and text styles for your assignment.
          </p>
        </div>
      </div>

      <TextStyleSection
        options={options}
        onChange={onChange}
      />
    </section>
  );
}