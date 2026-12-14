import React, { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function DocumentChecklist({ schemeSlug, documents = [] }) {
  const { t } = useLanguage();
  const storageKey = `schemefinder_checklist_${schemeSlug}`;

  const [checkedIds, setCheckedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setCheckedIds(saved ? JSON.parse(saved) : []);
    } catch {
      setCheckedIds([]);
    }
  }, [storageKey]);

  const saveChecked = (next) => {
    setCheckedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleDoc = (docId) => {
    if (checkedIds.includes(docId)) {
      saveChecked(checkedIds.filter((id) => id !== docId));
    } else {
      saveChecked([...checkedIds, docId]);
    }
  };

  const handleReset = () => {
    saveChecked([]);
  };

  const validIds = new Set(documents.map((d) => d.id));
  const readyCount = checkedIds.filter((id) => validIds.has(id)).length;
  const totalCount = documents.length;
  const pct = totalCount > 0 ? Math.round((readyCount / totalCount) * 100) : 0;
  const pendingDocs = documents.filter((d) => !checkedIds.includes(d.id));

  const getStatusBadge = (status) => {
    if (status === 'MANDATORY') {
      return { text: t.details.statusMandatory, cls: 'badge-central' };
    }
    if (status === 'OPTIONAL') {
      return { text: t.details.statusOptional, cls: 'badge-category' };
    }
    if (status === 'CONDITIONAL') {
      return { text: t.details.statusConditional, cls: 'badge-state' };
    }
    return { text: t.details.statusNeedsVerification, cls: 'badge-partial' };
  };

  return (
    <div>
      <p style={{ marginTop: 0, color: '#475569' }}>{t.details.documentsSubtitle}</p>

      <div className="checklist-progress-box">
        <div className="checklist-progress-header">
          <span>
            {t.details.readyCount
              .replace('{ready}', String(readyCount))
              .replace('{total}', String(totalCount))}{' '}
            ({pct}%)
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleReset}
            disabled={readyCount === 0}
          >
            <RotateCcw size={14} />
            {t.details.resetChecklist}
          </button>
        </div>
        <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div>
        {documents.map((doc) => {
          const isChecked = checkedIds.includes(doc.id);
          const badge = getStatusBadge(doc.requirement_status);
          return (
            <label key={doc.id} className={`doc-item ${isChecked ? 'checked' : ''}`}>
              <input
                type="checkbox"
                className="doc-checkbox"
                checked={isChecked}
                onChange={() => toggleDoc(doc.id)}
              />
              <div className="doc-content">
                <div className="doc-header">
                  <span className="doc-name">{doc.document_name}</span>
                  <span className={`badge ${badge.cls}`}>{badge.text}</span>
                </div>
                {doc.condition_note && (
                  <p className="doc-meta">
                    <strong>{t.details.conditionLabel}:</strong> {doc.condition_note}
                  </p>
                )}
                <p className="doc-meta" style={{ color: '#64748b' }}>
                  <strong>{t.details.sourceLabel}:</strong> {doc.source_reference}
                </p>
              </div>
            </label>
          );
        })}
      </div>

      {pendingDocs.length === 0 && totalCount > 0 ? (
        <div className="pending-box ready-all">
          <CheckCircle2 size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          {t.details.allDocsReady}
        </div>
      ) : (
        <div className="pending-box">
          <strong>
            <AlertCircle size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
            {t.details.pendingTitle} ({pendingDocs.length}):
          </strong>
          <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.25rem' }}>
            {pendingDocs.map((d) => (
              <li key={d.id}>{d.document_name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
