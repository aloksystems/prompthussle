export default function RootLoading() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="loader-spinner" aria-hidden />
      <span className="loader-label">Loading a little inspiration…</span>
    </div>
  );
}
