import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Calculator, ClipboardList,
  Lightbulb, Leaf, Menu, X, TreePine,
} from 'lucide-react';
import { CarbonProvider } from './context/CarbonContext.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';
import CalculatorPage from './components/Calculator/Calculator.jsx';
import Tracker from './components/Tracker/Tracker.jsx';
import Insights from './components/Insights/Insights.jsx';
import Tips from './components/Tips/Tips.jsx';
import './index.css';

const NAV_ITEMS = [
  { to: '/',           Icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/calculator', Icon: Calculator,       label: 'Calculator'   },
  { to: '/tracker',    Icon: ClipboardList,    label: 'Activity Log' },
  { to: '/insights',   Icon: Lightbulb,        label: 'Insights'     },
  { to: '/tips',       Icon: Leaf,             label: 'Eco Tips'     },
];

function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'active' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <NavLink to="/" className="sidebar-logo" onClick={onClose}>
            <div className="sidebar-logo-icon">
              <TreePine size={20} strokeWidth={2} />
            </div>
            <div className="sidebar-logo-text">
              EcoTrack
              <span>Carbon Footprint</span>
            </div>
          </NavLink>
        </div>

        <nav className="sidebar-nav" role="navigation">
          <div className="nav-section-label">Menu</div>
          {NAV_ITEMS.map(({ to, Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
              aria-label={label}
            >
              <span className="nav-item-icon" aria-hidden="true">
                <Icon size={16} strokeWidth={2} />
              </span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)' }}>
          <p style={{ fontSize: '0.7rem', color: 'var(--color-text-faint)', lineHeight: 1.5 }}>
            Emission factors sourced from IPCC AR6 &amp; EPA GHG Equivalencies.
          </p>
        </div>
      </aside>
    </>
  );
}

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-to-main">
        Skip to main content
      </a>
      <button
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label="Toggle navigation menu"
        aria-expanded={sidebarOpen}
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="main-content" id="main-content" role="main">
        <Routes>
          <Route path="/"           element={<Dashboard />}     />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/tracker"    element={<Tracker />}       />
          <Route path="/insights"   element={<Insights />}      />
          <Route path="/tips"       element={<Tips />}          />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <CarbonProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </CarbonProvider>
  );
}
