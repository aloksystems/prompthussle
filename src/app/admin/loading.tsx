export default function AdminLoading() {
  return (
    <div className="admin-page admin-skeleton" role="status" aria-live="polite">
      <div className="skeleton-line title" />
      <div className="skeleton-line" />
      <div className="analytics-grid">
        <div className="analytics-card skeleton-block" />
        <div className="analytics-card skeleton-block" />
        <div className="analytics-card skeleton-block" />
      </div>
      <div className="skeleton-block panel-skeleton" />
    </div>
  );
}
