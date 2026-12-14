import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, beforeEach } from 'vitest';
import { LanguageProvider } from '../context/LanguageContext';
import DocumentChecklist from '../components/DocumentChecklist';

const SAMPLE_DOCS = [
  {
    id: 101,
    doc_key: 'aadhaar',
    requirement_status: 'MANDATORY',
    source_reference: 'pmkisan.gov.in',
    document_name: 'Aadhaar Card',
    condition_note: 'Mandatory for e-KYC.',
  },
  {
    id: 102,
    doc_key: 'land-record',
    requirement_status: 'MANDATORY',
    source_reference: 'pmkisan.gov.in',
    document_name: 'Land Ownership Records',
    condition_note: 'Proof of cultivable land.',
  },
  {
    id: 103,
    doc_key: 'identity-proof',
    requirement_status: 'OPTIONAL',
    source_reference: 'pmkisan.gov.in',
    document_name: 'Voter ID',
    condition_note: 'Only if requested.',
  },
];

describe('DocumentChecklist component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('tracks ready vs pending documents and resets independently per scheme', () => {
    render(
      <LanguageProvider>
        <DocumentChecklist schemeSlug="pm-kisan" documents={SAMPLE_DOCS} />
      </LanguageProvider>
    );

    expect(screen.getByText(/0 of 3 documents ready/i)).toBeInTheDocument();
    expect(screen.getByText(/Pending Documents \(3\)/i)).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(3);

    // Tick first two documents
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);
    expect(screen.getByText(/2 of 3 documents ready \(67%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Pending Documents \(1\)/i)).toBeInTheDocument();

    // Verify saved in per-scheme localStorage key
    expect(JSON.parse(localStorage.getItem('schemefinder_checklist_pm-kisan'))).toEqual([101, 102]);
    expect(localStorage.getItem('schemefinder_checklist_pmfby')).toBeNull();

    // Tick third document -> All ready
    fireEvent.click(checkboxes[2]);
    expect(screen.getByText(/3 of 3 documents ready \(100%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/All listed documents are marked ready/i)).toBeInTheDocument();

    // Reset checklist
    fireEvent.click(screen.getByRole('button', { name: /Reset Checklist/i }));
    expect(screen.getByText(/0 of 3 documents ready \(0%\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Pending Documents \(3\)/i)).toBeInTheDocument();
  });
});
