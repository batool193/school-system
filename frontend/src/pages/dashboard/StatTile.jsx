// A single dashboard metric card. Never renders a fabricated number — while
// loading it shows a skeleton, and if the backing service fails it shows
// "Unavailable" instead of guessing a value.
export default function StatTile({ label, value, loading, error }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      {loading && <div className="mt-2 h-7 w-16 animate-pulse rounded bg-slate-200" />}
      {!loading && error && <p className="mt-2 text-sm text-slate-400">Unavailable</p>}
      {!loading && !error && <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>}
    </div>
  );
}
