import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  HiOutlineHome,
  HiOutlineDocument,
  HiOutlineCloudUpload,
  HiOutlineSearch,
  HiOutlineClipboardCheck,
  HiOutlineUsers,
  HiOutlineShieldCheck,
  HiOutlineLogout,
  HiOutlineBell,
  HiOutlineCog,
} from 'react-icons/hi';

const roleNavItems = {
  admin: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/documents', icon: HiOutlineDocument, label: 'Documents' },
    { to: '/upload', icon: HiOutlineCloudUpload, label: 'Upload' },
    { to: '/search', icon: HiOutlineSearch, label: 'Search' },
    { to: '/workflows', icon: HiOutlineClipboardCheck, label: 'Workflows' },
    { to: '/users', icon: HiOutlineUsers, label: 'Users' },
    { to: '/audit-logs', icon: HiOutlineShieldCheck, label: 'Audit Logs' },
  ],
  manager: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/documents', icon: HiOutlineDocument, label: 'Documents' },
    { to: '/upload', icon: HiOutlineCloudUpload, label: 'Upload' },
    { to: '/search', icon: HiOutlineSearch, label: 'Search' },
    { to: '/workflows', icon: HiOutlineClipboardCheck, label: 'Workflows' },
  ],
  senior_approver: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/documents', icon: HiOutlineDocument, label: 'Documents' },
    { to: '/search', icon: HiOutlineSearch, label: 'Search' },
    { to: '/workflows', icon: HiOutlineClipboardCheck, label: 'Workflows' },
  ],
  contributor: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/documents', icon: HiOutlineDocument, label: 'Documents' },
    { to: '/upload', icon: HiOutlineCloudUpload, label: 'Upload' },
    { to: '/search', icon: HiOutlineSearch, label: 'Search' },
    { to: '/workflows', icon: HiOutlineClipboardCheck, label: 'Workflows' },
  ],
  viewer: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/documents', icon: HiOutlineDocument, label: 'Documents' },
    { to: '/search', icon: HiOutlineSearch, label: 'Search' },
  ],
  external: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/documents', icon: HiOutlineDocument, label: 'Documents' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = roleNavItems[user?.role] || roleNavItems.viewer;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-surface-900/80 backdrop-blur-xl border-r border-surface-700/50 flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-surface-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <HiOutlineDocument className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">DMS</h1>
            <p className="text-xs text-surface-400">Document Manager</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-primary-600/20 text-primary-400 border border-primary-500/20'
                      : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/50'
                  }`
                }
              >
                <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-surface-700/50">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-surface-200 truncate">{user?.name}</p>
            <p className="text-xs text-surface-500 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-surface-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <HiOutlineLogout className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
