/**
 * Component render tests for key pages.
 * Tests check that components render without crashing and display key elements.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CarbonProvider } from '../../context/CarbonContext.jsx';
import Dashboard from '../../components/Dashboard/Dashboard.jsx';
import Calculator from '../../components/Calculator/Calculator.jsx';
import Tracker from '../../components/Tracker/Tracker.jsx';
import Tips from '../../components/Tips/Tips.jsx';

function renderPage(Page, route = '/') {
  return render(
    <CarbonProvider>
      <MemoryRouter initialEntries={[route]}>
        <Page />
      </MemoryRouter>
    </CarbonProvider>,
  );
}

/* ── Dashboard ──────────────────────────────────────────────────── */
describe('Dashboard', () => {
  beforeEach(() => localStorage.clear());

  it('renders welcome screen when no calculation has been done', () => {
    renderPage(Dashboard);
    expect(screen.getByText(/Welcome to EcoTrack/i)).toBeInTheDocument();
  });

  it('shows a link to the calculator', () => {
    renderPage(Dashboard);
    expect(screen.getByRole('link', { name: /Calculate My Footprint/i })).toBeInTheDocument();
  });

  it('displays feature cards', () => {
    renderPage(Dashboard);
    expect(screen.getByText('Smart Calculator')).toBeInTheDocument();
    expect(screen.getByText('Activity Tracker')).toBeInTheDocument();
  });
});

/* ── Calculator ─────────────────────────────────────────────────── */
describe('Calculator', () => {
  beforeEach(() => localStorage.clear());

  it('renders the first step (Profile)', () => {
    renderPage(Calculator, '/calculator');
    expect(screen.getByText(/Carbon Calculator/i)).toBeInTheDocument();
  });

  it('shows step progress indicator', () => {
    renderPage(Calculator, '/calculator');
    // Step indicator should have multiple step dots
    const stepDots = document.querySelectorAll('.step-dot');
    expect(stepDots.length).toBe(6);
  });

  it('renders Next button', () => {
    renderPage(Calculator, '/calculator');
    expect(screen.getByRole('button', { name: /Next/i })).toBeInTheDocument();
  });

  it('renders Back button (disabled on first step)', () => {
    renderPage(Calculator, '/calculator');
    const backBtn = screen.getByRole('button', { name: /Go to previous step/i });
    expect(backBtn).toBeDisabled();
  });

  it('name input is present', () => {
    renderPage(Calculator, '/calculator');
    expect(screen.getByLabelText(/Your name/i)).toBeInTheDocument();
  });
});

/* ── Tracker ────────────────────────────────────────────────────── */
describe('Tracker', () => {
  beforeEach(() => localStorage.clear());

  it('renders the activity log page', () => {
    renderPage(Tracker, '/tracker');
    expect(screen.getByText(/Activity Log/i)).toBeInTheDocument();
  });

  it('shows weekly summary stats', () => {
    renderPage(Tracker, '/tracker');
    expect(screen.getByText('This Week')).toBeInTheDocument();
  });

  it('shows tab buttons', () => {
    renderPage(Tracker, '/tracker');
    // Buttons contain SVG icons + text — query by accessible role and partial name
    const buttons = screen.getAllByRole('button');
    const labels = buttons.map((b) => b.textContent);
    expect(labels.some((l) => l.includes('Log Activity'))).toBe(true);
    expect(labels.some((l) => l.includes('Quick Add'))).toBe(true);
  });

  it('renders log form with category select', () => {
    renderPage(Tracker, '/tracker');
    expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
  });

  it('renders CO₂ input field', () => {
    renderPage(Tracker, '/tracker');
    expect(screen.getByLabelText(/CO₂ emitted/i)).toBeInTheDocument();
  });
});

/* ── Tips ───────────────────────────────────────────────────────── */
describe('Tips', () => {
  beforeEach(() => localStorage.clear());

  it('renders the eco tips page', () => {
    renderPage(Tips, '/tips');
    expect(screen.getByText(/Eco Tips/i)).toBeInTheDocument();
  });

  it('shows filter controls', () => {
    renderPage(Tips, '/tips');
    // There are two "All" buttons: category filter and difficulty filter
    const allBtns = screen.getAllByText('All');
    expect(allBtns.length).toBeGreaterThanOrEqual(1);
  });

  it('renders tip cards', () => {
    renderPage(Tips, '/tips');
    // Each tip card has an apply button with aria-pressed attribute
    const applyBtns = document.querySelectorAll('[aria-pressed]');
    expect(applyBtns.length).toBeGreaterThan(0);
  });

  it('shows sort dropdown', () => {
    renderPage(Tips, '/tips');
    expect(screen.getByLabelText('Sort tips by')).toBeInTheDocument();
  });
});
