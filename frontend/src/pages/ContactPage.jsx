import React, { useState } from 'react';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { submitContactInquiry } from '../api/client';
import { ErrorBanner } from '../components/StatusViews';
import { useLanguage } from '../context/LanguageContext';

export default function ContactPage() {
  const { lang, t } = useLanguage();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setApiError('');

    const clientErrors = {};
    if (form.name.trim().length < 2) {
      clientErrors.name = t.contact.namePlaceholder;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      clientErrors.email = t.contact.emailPlaceholder;
    }
    if (form.subject.trim().length < 2) {
      clientErrors.subject = t.contact.subjectPlaceholder;
    }
    if (form.message.trim().length < 10) {
      clientErrors.message = t.contact.messagePlaceholder;
    }

    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactInquiry({ ...form, lang });
      setSuccessMsg(res.message);
      setForm({ name: '', email: '', subject: '', message: '' });
      setErrors({});
    } catch (err) {
      if (err.data && err.data.errors) {
        setErrors(err.data.errors);
      } else {
        setApiError(err.message || t.common.errorGeneric);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>{t.contact.title}</h1>
          <p>{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2">
          {/* Placeholder Contact Information */}
          <div className="card">
            <h2 style={{ marginTop: 0, color: '#0f2b5b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={20} />
              {t.contact.infoTitle}
            </h2>
            <p style={{ color: '#475569', fontSize: '0.92rem' }}>{t.contact.infoNotice}</p>

            <div className="info-kv-list" style={{ marginTop: '1.25rem' }}>
              {t.contact.placeholders.map((item, idx) => (
                <div key={idx} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                  <div className="info-kv-label">{item.label}</div>
                  <div className="info-kv-value">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Validated Contact Form */}
          <div className="card">
            <h2 style={{ marginTop: 0, color: '#0f2b5b' }}>{t.contact.formTitle}</h2>

            {successMsg && (
              <div className="success-banner" role="status">
                <CheckCircle2 size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                {successMsg}
              </div>
            )}

            {apiError && <ErrorBanner message={apiError} />}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                <label className="form-label" htmlFor="contact-name">
                  {t.contact.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-control"
                  placeholder={t.contact.namePlaceholder}
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                <label className="form-label" htmlFor="contact-email">
                  {t.contact.emailLabel}
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="form-control"
                  placeholder={t.contact.emailPlaceholder}
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                <label className="form-label" htmlFor="contact-subject">
                  {t.contact.subjectLabel}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  className="form-control"
                  placeholder={t.contact.subjectPlaceholder}
                  value={form.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                />
                {errors.subject && <span className="form-error">{errors.subject}</span>}
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="contact-message">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  className="form-control"
                  placeholder={t.contact.messagePlaceholder}
                  value={form.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                />
                {errors.message && <span className="form-error">{errors.message}</span>}
              </div>

              <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: 0 }}>
                {t.contact.privacyNote}
              </p>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={15} />
                {submitting ? t.contact.submittingBtn : t.contact.submitBtn}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
