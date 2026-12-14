import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Info,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';
import { fetchSchemeBySlug } from '../api/client';
import DocumentChecklist from '../components/DocumentChecklist';
import { ErrorBanner, LoadingState } from '../components/StatusViews';
import { useLanguage } from '../context/LanguageContext';

export default function SchemeDetailsPage() {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const loadScheme = async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    try {
      const res = await fetchSchemeBySlug(slug, lang);
      setScheme(res.scheme);
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message || t.common.errorGeneric);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScheme();
  }, [slug, lang]);

  if (loading) {
    return (
      <div className="container section">
        <LoadingState />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container section">
        <div className="status-box">
          <h2>{t.details.notFoundTitle}</h2>
          <p>{t.details.notFoundDesc}</p>
          <Link to="/schemes" className="btn btn-primary">
            <ArrowLeft size={16} />
            {t.details.backToSchemes}
          </Link>
        </div>
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="container section">
        <ErrorBanner message={error} onRetry={loadScheme} />
        <Link to="/schemes" className="btn btn-outline">
          <ArrowLeft size={16} />
          {t.details.backToSchemes}
        </Link>
      </div>
    );
  }

  const isCentral = scheme.government_level === 'CENTRAL';
  const verBadge =
    scheme.verification_status === 'VERIFIED'
      ? t.common.verified
      : scheme.verification_status === 'PARTIALLY_VERIFIED'
      ? t.common.partiallyVerified
      : t.common.needsVerification;

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <div style={{ marginBottom: '0.9rem' }}>
            <Link
              to="/schemes"
              style={{ color: '#dbeafe', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
            >
              <ArrowLeft size={16} />
              {t.details.backToSchemes}
            </Link>
          </div>
          <div className="badge-row" style={{ marginBottom: '0.75rem' }}>
            <span className={`badge ${isCentral ? 'badge-central' : 'badge-state'}`}>
              {isCentral ? t.common.centralGovt : t.common.stateGovt}
            </span>
            <span className="badge badge-category">{scheme.category_name}</span>
            <span
              className={`badge ${
                scheme.verification_status === 'VERIFIED' ? 'badge-verified' : 'badge-partial'
              }`}
            >
              <CheckCircle2 size={12} />
              {verBadge}
            </span>
          </div>
          <h1>{scheme.name}</h1>
          <p>{scheme.short_summary}</p>
        </div>
      </section>

      <section className="section">
        <div className="container details-layout">
          {/* Left Primary Content */}
          <div>
            <article className="card detail-section">
              <h2>
                <Info size={20} />
                {t.details.overview}
              </h2>
              <p style={{ margin: 0 }}>{scheme.description}</p>
            </article>

            <article className="card detail-section">
              <h2>
                <Award size={20} />
                {t.details.benefits}
              </h2>
              <p style={{ margin: 0 }}>{scheme.benefits}</p>
            </article>

            <article className="card detail-section">
              <h2>
                <ShieldCheck size={20} />
                {t.details.eligibilityConditions}
              </h2>
              <p style={{ marginBottom: '0.9rem' }}>{scheme.eligibility_summary}</p>

              {scheme.eligibility_criteria && scheme.eligibility_criteria.length > 0 && (
                <div style={{ background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <strong style={{ fontSize: '0.9rem', color: '#0f2b5b' }}>
                    {t.details.recordedRulesTitle}:
                  </strong>
                  <ul className="criteria-list">
                    {scheme.eligibility_criteria.map((rule) => (
                      <li key={rule.id}>
                        <span style={{ fontWeight: 600 }}>[{rule.rule_group_type}]</span> {rule.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>

            <article className="card detail-section">
              <h2>
                <FileCheck2 size={20} />
                {t.details.documentsTitle}
              </h2>
              <DocumentChecklist schemeSlug={scheme.slug} documents={scheme.documents || []} />
            </article>

            <article className="card detail-section">
              <h2>
                <ListChecks size={20} />
                {t.details.applicationProcedure}
              </h2>
              <p className="procedure-steps">{scheme.application_procedure}</p>
            </article>
          </div>

          {/* Right Sidebar Metadata & Official Sources */}
          <aside>
            <div className="card detail-section">
              <div className="info-kv-list">
                <div>
                  <div className="info-kv-label">{t.details.department}</div>
                  <div className="info-kv-value">{scheme.department}</div>
                </div>
                <div>
                  <div className="info-kv-label">{t.details.category}</div>
                  <div className="info-kv-value">{scheme.category_name}</div>
                </div>
                <div>
                  <div className="info-kv-label">{t.details.stateAvailability}</div>
                  <div className="info-kv-value">{scheme.state_availability_label}</div>
                </div>
                <div>
                  <div className="info-kv-label">{t.details.beneficiaries}</div>
                  <div className="info-kv-value">
                    {(scheme.beneficiaries || []).map((b) => b.name).join(', ')}
                  </div>
                </div>
                <div>
                  <div className="info-kv-label">{t.details.lastVerified}</div>
                  <div className="info-kv-value">{scheme.last_verified_date}</div>
                </div>
              </div>

              <div style={{ marginTop: '1.25rem' }}>
                <a
                  href={scheme.official_apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-accent"
                  style={{ width: '100%' }}
                >
                  {t.details.officialApplyPortal}
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            <div className="card detail-section">
              <h2 style={{ fontSize: '1.08rem' }}>{t.details.officialLinksTitle}</h2>
              <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: 0 }}>
                {t.details.sourcesHeading}:
              </p>
              <ul style={{ paddingLeft: '1.1rem', margin: '0 0 0.9rem' }}>
                {(scheme.sources || []).map((src) => (
                  <li key={src.id} style={{ marginBottom: '0.55rem' }}>
                    <a href={src.source_url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>
                      {src.source_title} <ExternalLink size={13} />
                    </a>
                    {src.notes && (
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{src.notes}</div>
                    )}
                  </li>
                ))}
              </ul>
              {scheme.verification_notes && (
                <div style={{ fontSize: '0.83rem', background: '#f8fafc', padding: '0.65rem 0.75rem', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <strong>{t.details.verificationNotes}:</strong> {scheme.verification_notes}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
