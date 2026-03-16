import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { LogMealPage } from './pages/LogMealPage';
import { SettingsPage } from './pages/SettingsPage';
import { WeeklyPage } from './pages/WeeklyPage';
import { useI18n } from './hooks/useI18n';

function IconDashboard() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

function IconBarChart() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="13" width="4" height="8" rx="1.5" />
      <rect x="10" y="8" width="4" height="13" rx="1.5" />
      <rect x="17" y="4" width="4" height="17" rx="1.5" />
    </svg>
  );
}

function IconSliders() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="8"  cy="6"  r="2.5" fill="var(--card)" />
      <circle cx="16" cy="12" r="2.5" fill="var(--card)" />
      <circle cx="10" cy="18" r="2.5" fill="var(--card)" />
    </svg>
  );
}

function BottomNav() {
  const { t } = useI18n();

  const navItems = [
    { to: '/',        end: true,  Icon: IconDashboard, label: t('dashboard') },
    { to: '/log',     end: false, Icon: IconPlus,      label: t('add') },
    { to: '/weekly',  end: false, Icon: IconBarChart,  label: t('weekly') },
    { to: '/settings',end: false, Icon: IconSliders,   label: t('settings') },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        display: 'flex',
        alignItems: 'stretch',
        backgroundColor: 'rgba(255, 255, 255, 0.70)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(231, 229, 228, 0.8)',
        paddingBottom: 'max(env(safe-area-inset-bottom), 8px)',
        paddingLeft: 8,
        paddingRight: 8,
        paddingTop: 8,
        boxShadow: '0 -4px 24px rgba(28, 25, 23, 0.06)',
        zIndex: 100,
      }}
    >
      {navItems.map(({ to, end, Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          style={{ flex: 1, display: 'flex', minHeight: 0, minWidth: 0 }}
        >
          {({ isActive }) => (
            <span
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                paddingTop: 6,
                paddingBottom: 6,
                borderRadius: 14,
                color: isActive ? 'var(--accent)' : 'var(--muted)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
              }}
            >
              {/* Active indicator dot */}
              <span
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                  opacity: isActive ? 1 : 0,
                  transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
              <Icon />
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.01em',
                  lineHeight: 1,
                }}
              >
                {label}
              </span>
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"         element={<DashboardPage />} />
        <Route path="/log"      element={<LogMealPage />} />
        <Route path="/weekly"   element={<WeeklyPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}
