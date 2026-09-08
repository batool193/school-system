export default function FormSection({ title, description, children }) {
  return (
    <fieldset className="rounded-lg border border-slate-200 p-4">
      {title && <legend className="px-1 text-sm font-semibold text-slate-800">{title}</legend>}
      {description && <p className="mb-3 text-sm text-slate-500">{description}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
