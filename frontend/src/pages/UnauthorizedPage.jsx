import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-center">
      <h1 className="text-3xl font-semibold text-slate-900">403</h1>
      <p className="text-sm text-slate-500">You don't have permission to access this page.</p>
      <Link to="/dashboard" className="text-sm font-medium text-blue-600 hover:underline">
        Back to dashboard
      </Link>
    </div>
  );
}
