import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { LanguageProvider } from '../context/LanguageContext';
import Header from '../components/Header';
import ContactPage from '../pages/ContactPage';
import EligibilityCheckerPage from '../pages/EligibilityCheckerPage';

describe('Language selector, Contact validation, and Eligibility integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('switches UI language between English, Kannada, and Hindi without Telugu', () => {
    render(
      <LanguageProvider>
        <MemoryRouter>
          <Header />
        </MemoryRouter>
      </LanguageProvider>
    );

    const select = screen.getByRole('combobox', { name: /language/i });
    const options = Array.from(select.querySelectorAll('option')).map((o) => o.value);
    expect(options).toEqual(['en', 'kn', 'hi']);
    expect(options).not.toContain('te');

    fireEvent.change(select, { target: { value: 'kn' } });
    expect(screen.getByText('ಮುಖಪುಟ')).toBeInTheDocument();

    fireEvent.change(select, { target: { value: 'hi' } });
    expect(screen.getByText('होम')).toBeInTheDocument();
  });

  it('validates contact form and submits cleanly to Flask API', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', message: 'Thank you! Validated.' }),
    });

    render(
      <LanguageProvider>
        <MemoryRouter>
          <ContactPage />
        </MemoryRouter>
      </LanguageProvider>
    );

    // Invalid empty submit shows client validation errors
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));
    expect(screen.getByText(/Enter your full name/i)).toBeInTheDocument();

    // Valid submit triggers fetch POST /api/contact
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Asha Kumar' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: 'asha@example.com' } });
    fireEvent.change(screen.getByLabelText(/Subject/i), { target: { value: 'Scheme Question' } });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: 'Checking whether Karnataka Vidyasiri covers diploma students.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));
    await waitFor(() => {
      expect(screen.getByText(/Thank you! Validated./i)).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('displays official disclaimer and 3 result categories on Eligibility Checker', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        language: 'en',
        disclaimer:
          'These results are preliminary screening based on recorded scheme criteria. Final eligibility and approval are determined by the concerned government department.',
        category_labels: {
          matches: 'Matches Recorded Criteria',
          needs_more_info: 'Needs More Information',
          does_not_match: 'Does Not Match Recorded Criteria',
        },
        summary: {
          total_schemes: 25,
          matches_count: 1,
          needs_more_info_count: 1,
          does_not_match_count: 1,
        },
        results: {
          matches: [
            {
              slug: 'pm-kisan',
              name: 'PM-KISAN',
              government_level: 'CENTRAL',
              category_name: 'Agriculture & Farmers',
              state_availability_label: 'All India',
              reason_summary: 'All conditions satisfied.',
              satisfied_conditions: ['Owns cultivable agricultural land'],
              missing_conditions: [],
              failed_conditions: [],
            },
          ],
          needs_more_info: [
            {
              slug: 'pmfby',
              name: 'PMFBY',
              government_level: 'CENTRAL',
              category_name: 'Agriculture & Farmers',
              state_availability_label: 'All India',
              reason_summary: '1 detail needed.',
              satisfied_conditions: [],
              missing_conditions: [{ field_name: 'grows_notified_crop', label: 'Notified crop', prompt: 'Please confirm' }],
              failed_conditions: [],
            },
          ],
          does_not_match: [
            {
              slug: 'gruha-lakshmi-karnataka',
              name: 'Gruha Lakshmi',
              government_level: 'STATE',
              category_name: 'Women Empowerment',
              state_availability_label: 'Karnataka',
              reason_summary: '1 condition unmet.',
              satisfied_conditions: [],
              missing_conditions: [],
              failed_conditions: ['Applicant must be a woman'],
            },
          ],
        },
      }),
    });

    render(
      <LanguageProvider>
        <MemoryRouter>
          <EligibilityCheckerPage />
        </MemoryRouter>
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Farmer \(Karnataka\)/i }));

    await waitFor(() => {
      expect(screen.getByText('Preliminary Eligibility Results')).toBeInTheDocument();
    });
    expect(screen.getByText('Matches Recorded Criteria')).toBeInTheDocument();
    expect(screen.getByText('Needs More Information')).toBeInTheDocument();
    expect(screen.getByText('Does Not Match Recorded Criteria')).toBeInTheDocument();
    expect(screen.getAllByText(/preliminary screening based on recorded scheme criteria/i).length).toBeGreaterThanOrEqual(1);
  });
});
