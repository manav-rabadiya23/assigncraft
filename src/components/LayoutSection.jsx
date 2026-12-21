import DocumentOptions from "./DocumentOptions";

export default function LayoutSection({
  options,
  customDetails,
  onToggleDetailsTable,
  onToggleTableField,
  onReorderTableField,
  onSetHeaderMode,
  onToggleHeaderField,
  onReorderHeaderField,
  onSetFooterMode,
  onToggleFooterField,
  onReorderFooterField,
  onTogglePageNumbers,
  onToggleCode,
  onToggleOutput,
  onToggleSamples,
  onAddCustomAnswerSection,
  onToggleCustomAnswerSection,
  onRenameCustomAnswerSection,
  onDeleteCustomAnswerSection,
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-300/30 sm:p-8">
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
          3
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Layout
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Configure the document layout, headers, footers, and answer sections.
          </p>
        </div>
      </div>

      <DocumentOptions
        options={options}
        customDetails={customDetails}
        onToggleDetailsTable={onToggleDetailsTable}
        onToggleTableField={onToggleTableField}
        onReorderTableField={onReorderTableField}
        onSetHeaderMode={onSetHeaderMode}
        onToggleHeaderField={onToggleHeaderField}
        onReorderHeaderField={onReorderHeaderField}
        onSetFooterMode={onSetFooterMode}
        onToggleFooterField={onToggleFooterField}
        onReorderFooterField={onReorderFooterField}
        onTogglePageNumbers={onTogglePageNumbers}
        onToggleCode={onToggleCode}
        onToggleOutput={onToggleOutput}
        onToggleSamples={onToggleSamples}
        onAddCustomAnswerSection={onAddCustomAnswerSection}
        onToggleCustomAnswerSection={onToggleCustomAnswerSection}
        onRenameCustomAnswerSection={onRenameCustomAnswerSection}
        onDeleteCustomAnswerSection={onDeleteCustomAnswerSection}
      />
    </section>
  );
}