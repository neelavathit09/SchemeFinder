import React from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function LoadingState({ message }) {
  const { t } = useLanguage();
  return (
    <div className="status-box" role="status" aria-live="polite">
      <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: '#0f2b5b' }} />
      <p style={{ marginBottom: 0, fontWeight: 600 }}>{message || t.common.loading}</p>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  const { t } = useLanguage();
  return (
    <div className="error-banner" role="alert">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <AlertTriangle size={20} />
        <span>{message || t.common.errorGeneric}</span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          <RefreshCw size={14} />
          {t.common.retry}
        </button>
      )}
    </div>
  );
}
