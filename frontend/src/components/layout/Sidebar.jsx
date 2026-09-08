import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { NAV_SECTIONS } from '../../constants/navigation';

// `role` comes from the authenticated user (see MainLayout / useAuth).
export default function Sidebar({ role }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">
      <div className="flex h-16 items-center border-b border-slate-200 px-6">
        <span className="text-lg font-semibold text-slate-900">School Admin</span>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => {
          const items = role ? section.items.filter((item) => item.roles.includes(role)) : section.items;
          if (items.length === 0) return null;

          return (
            <div key={section.title}>
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {section.title}
              </p>
              <div className="mt-2 space-y-1">
                {items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      cn(
                        'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
