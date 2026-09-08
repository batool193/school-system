import LoadingState from '../common/LoadingState';
import EmptyState from '../common/EmptyState';
import ErrorState from '../common/ErrorState';

// Wraps a <table> with consistent loading/empty/error handling.
// Usage: <TableContainer loading={loading} error={error} isEmpty={rows.length === 0} onRetry={refetch}>
//          <table>...</table>
//        </TableContainer>
export default function TableContainer({
  loading,
  error,
  isEmpty,
  emptyTitle = 'No records found',
  emptyMessage,
  onRetry,
  children,
}) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (isEmpty) return <EmptyState title={emptyTitle} message={emptyMessage} />;

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 shadow-sm">
      {children}
    </div>
  );
}
