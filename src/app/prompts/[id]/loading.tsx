export default function PromptDetailLoading() {
  return (
    <div className="detail-page detail-skeleton" role="status" aria-live="polite">
      <div className="skeleton-line back-skeleton" />
      <div className="detail-layout">
        <div className="detail-visual skeleton-block" />
        <div className="detail-content">
          <div className="skeleton-line short" />
          <div className="skeleton-line title" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
          <div className="skeleton-block prompt-skeleton" />
          <div className="skeleton-line med" />
        </div>
      </div>
    </div>
  );
}
