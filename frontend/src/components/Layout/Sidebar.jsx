import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/',            label: 'Tableau de bord', icon: '📊', roles: null },
  { to: '/forets',      label: 'Forêts',           icon: '🌲', roles: null },
  { to: '/parcelles',   label: 'Parcelles',        icon: '🗺️',  roles: null },
  { to: '/essences',    label: 'Essences',         icon: '🌿', roles: null },
  { to: '/titres',      label: 'Titres Forestiers',icon: '📋', roles: null },
  { to: '/operations',  label: 'Opérations',       icon: '⚙️',  roles: null },
  { to: '/clients',     label: 'Clients',          icon: '🏢', roles: null },
  { to: '/contrats',    label: 'Contrats',         icon: '📝', roles: null },
  { to: '/ventes',      label: 'Ventes',           icon: '💰', roles: null },
  { to: '/finances',    label: 'Finances',         icon: '📈', roles: ['admin','directeur','comptable'] },
  { to: '/utilisateurs',label: 'Utilisateurs',     icon: '👥', roles: ['admin','directeur'] },
];

export default function Sidebar({ open, onClose }) {
  const { user, hasRole } = useAuth();

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed top-0 left-0 z-30 h-full w-64 bg-forest-900 text-white flex flex-col
        transform transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:static lg:translate-x-0 lg:flex
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-forest-700">
          <span className="text-2xl">🌳</span>
          <div>
            <div className="font-bold text-base leading-tight">COGEFOR</div>
            <div className="text-xs text-forest-300">Numérique</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {navItems.map((item) => {
            if (item.roles && !hasRole(...item.roles)) return null;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm font-medium transition-colors
                   ${isActive
                     ? 'bg-primary-600 text-white'
                     : 'text-forest-200 hover:bg-forest-700 hover:text-white'
                   }`
                }
              >
                <span className="text-base">{item.icon}</span>
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Utilisateur connecté */}
        <div className="px-4 py-3 border-t border-forest-700 text-xs text-forest-300">
          <div className="font-medium text-white">{user?.prenom} {user?.nom}</div>
          <div className="capitalize">{user?.role}</div>
        </div>
      </aside>
    </>
  );
}
