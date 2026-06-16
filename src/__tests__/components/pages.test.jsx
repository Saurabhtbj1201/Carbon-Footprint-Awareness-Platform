/**
 * Component render tests for key pages.
 * Tests check that components render without crashing, display key elements,
 * and meet accessibility requirements.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CarbonProvider } from '../../context/CarbonContext.jsx';
import Dashboard from '../../components/Dashboard/Dashboard.jsx';
import Calculator from '../../components/Calculator/Calculator.jsx';
import Tracker from '../../components/Tracker/Tracker.jsx';
import Tips from '../../components/Tips/Tips.jsx';
import Insights from '../../components/Insights/Insights.jsx';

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

  it('renders the main heading with correct role', () => {
    renderPage(Dashboard);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent(/Welcome to EcoTrack/i);
  });

  it('welcome screen has no broken links', () => {
    renderPage(Dashboard);
    const links = screen.getAllByRole('link');
    links.forEach((link) => {
      expect(link).toHaveAttribute('href');
    });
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

  it('step indicator has progressbar role with aria attributes', () => {
    renderPage(Calculator, '/calculator');
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '1');
    expect(progressbar).toHaveAttribute('aria-valuemax', '6');
  });

  it('step indicator has aria-valuemin', () => {
    renderPage(Calculator, '/calculator');
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuemin');
  });

  it('navigates to next step on Next click', async () => {
    renderPage(Calculator, '/calculator');
    const nextBtn = screen.getByRole('button', { name: /Next/i });
    fireEvent.click(nextBtn);
    await waitFor(() => {
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '2');
    });
  });

  it('privacy notice is visible on profile step', () => {
    renderPage(Calculator, '/calculator');
    expect(screen.getByText(/stored only in your browser/i)).toBeInTheDocument();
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

  it('tab buttons have aria-pressed state', () => {
    renderPage(Tracker, '/tracker');
    const buttons = screen.getAllByRole('button');
    const tabBtns = buttons.filter((b) => b.hasAttribute('aria-pressed'));
    expect(tabBtns.length).toBeGreaterThan(0);
  });

  it('log form has accessible form label', () => {
    renderPage(Tracker, '/tracker');
    expect(screen.getByRole('form', { name: /Log a new activity/i })).toBeInTheDocument();
  });

  it('shows validation error for empty description on submit', async () => {
    renderPage(Tracker, '/tracker');
    // Fill CO2 but leave description blank
    const co2Input = screen.getByLabelText(/CO₂ emitted/i);
    fireEvent.change(co2Input, { target: { value: '5' } });
    // The submit button within the form (not the tab button)
    const form = screen.getByRole('form', { name: /Log a new activity/i });
    const submitBtn = form.querySelector('button[type="submit"]');
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('shows quick-add presets', () => {
    renderPage(Tracker, '/tracker');
    const quickBtn = screen.getByRole('button', { name: /Quick Add/i });
    fireEvent.click(quickBtn);
    expect(screen.getByText(/Quick-add presets/i)).toBeInTheDocument();
  });

  it('quick-add preset items are keyboard accessible', () => {
    renderPage(Tracker, '/tracker');
    const quickBtn = screen.getByRole('button', { name: /Quick Add/i });
    fireEvent.click(quickBtn);
    const presetItems = document.querySelectorAll('[role="button"][tabindex="0"]');
    expect(presetItems.length).toBeGreaterThan(0);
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
    const allBtns = screen.getAllByText('All');
    expect(allBtns.length).toBeGreaterThanOrEqual(1);
  });

  it('renders tip cards', () => {
    renderPage(Tips, '/tips');
    const applyBtns = document.querySelectorAll('[aria-pressed]');
    expect(applyBtns.length).toBeGreaterThan(0);
  });

  it('shows sort dropdown', () => {
    renderPage(Tips, '/tips');
    expect(screen.getByLabelText('Sort tips by')).toBeInTheDocument();
  });

  it('tip apply buttons have descriptive aria-labels', () => {
    renderPage(Tips, '/tips');
    const applyBtns = screen.getAllByRole('button', { name: /Mark .* as applied/i });
    expect(applyBtns.length).toBeGreaterThan(0);
  });

  it('filter buttons have aria-pressed attribute', () => {
    renderPage(Tips, '/tips');
    const buttons = screen.getAllByRole('button');
    const filterBtns = buttons.filter((b) => b.hasAttribute('aria-pressed'));
    expect(filterBtns.length).toBeGreaterThan(0);
  });

  it('category filter changes visible tips', async () => {
    renderPage(Tips, '/tips');
    // Use getAllByRole since the tip card aria-label may also contain "Transport"
    const transportBtns = screen.getAllByRole('button', { name: /Transport/i });
    // The category filter button is the one without an aria-label override
    const filterBtn = transportBtns.find((b) => !b.getAttribute('aria-label'));
    fireEvent.click(filterBtn);
    await waitFor(() => {
      expect(filterBtn).toHaveAttribute('aria-pressed', 'true');
    });
  });
});

/* ── Insights ───────────────────────────────────────────────────── */
describe('Insights', () => {
  beforeEach(() => localStorage.clear());

  it('renders the insights page heading', () => {
    renderPage(Insights, '/insights');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Insights/i);
  });

  it('shows empty state when no calculation done', () => {
    renderPage(Insights, '/insights');
    expect(screen.getByText(/No data yet/i)).toBeInTheDocument();
  });

  it('empty state has a link to calculator', () => {
    renderPage(Insights, '/insights');
    expect(screen.getByRole('link', { name: /Go to Calculator/i })).toBeInTheDocument();
  });

  it('renders empty state description text', () => {
    renderPage(Insights, '/insights');
    expect(screen.getByText(/Complete the carbon calculator/i)).toBeInTheDocument();
  });
});
