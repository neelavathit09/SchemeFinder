import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function SchemeCard({ scheme }) {
  const { t } = useLanguage();

  const isCentral = scheme.government_level === 'CENTRAL';
  const govBadge = isCentral ? t.common.centralGovt : t.common.stateGovt;
  const verBadge =
    scheme.verification_status === 'VERIFIED'
      ? t.common.verified
      : scheme.verification_status === 'PARTIALLY_VERIFIED'
      ? t.common.partiallyVerified
      : t.common.needsVerification;

  return (
    <article className="card scheme-card">
      <div className="badge-row">
        <span className={`badge ${isCentral ? 'badge-central' : 'badge-state'}`}>{govBadge}</span>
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

      <h3 className="scheme-card-title">{scheme.name}</h3>
      <p className="scheme-card-summary">{scheme.short_summary}</p>

      <div className="scheme-card-meta">
        <span>
          <MapPin size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
          {scheme.state_availability_label}
        </span>
        {scheme.document_count !== undefined && (
          <span>
            <FileText size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
            {t.browse.docsBadge.replace('{count}', scheme.document_count)}
          </span>
        )}
      </div>

      <div className="scheme-card-footer">
        <Link to={`/schemes/${scheme.slug}`} className="btn btn-primary btn-sm">
          {t.common.viewDetails}
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}
