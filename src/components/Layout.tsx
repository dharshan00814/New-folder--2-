import { ReactNode, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { dealerProfile } from '../data';

type LayoutProps = {
  children: ReactNode;
};

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/service', label: 'Connect to Service' },
  { to: '/bookings', label: 'Bookings' },
  { to: '/inventory', label: 'Inventory' },
  { to: '/offers', label: 'Offers' },
  { to: '/contact', label: 'Contact' },
];

export function Layout({ children }: LayoutProps) {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="page-shell">
      <header className={`topbar ${navOpen ? 'topbar--open' : ''}`}>
        <div>
          <div className="brand-kicker">{dealerProfile.tagline}</div>
          <h1>{dealerProfile.ownerName}</h1>
        </div>

        <button
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={navOpen}
          onClick={() => setNavOpen((s) => !s)}
        >
          <span className="nav-toggle__bar" />
          <span className="nav-toggle__bar" />
          <span className="nav-toggle__bar" />
        </button>

        <nav className={`topnav ${navOpen ? 'open' : ''}`} aria-label="Primary">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={() => setNavOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {navOpen ? <div className="nav-backdrop" onClick={() => setNavOpen(false)} /> : null}
      </header>

      <main className="page-main">{children}</main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-card">
            <h4>About</h4>
            <p>{dealerProfile.ownerName} — Authorized Hyundai Experience.</p>
          </div>
          <div className="footer-card">
            <h4>Contact</h4>
            <p>{dealerProfile.address ?? 'Visit our showroom for details.'}</p>
          </div>
          <div className="footer-card">
            <h4>Links</h4>
            <p>
              <NavLink to="/contact">Contact</NavLink>
              {' · '}
              <NavLink to="/service">Service</NavLink>
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 12, color: 'var(--muted)' }}>
          © {new Date().getFullYear()} {dealerProfile.ownerName}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
