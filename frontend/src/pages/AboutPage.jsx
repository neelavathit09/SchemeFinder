import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>{t.about.title}</h1>
          <p>{t.about.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ marginBottom: '2rem' }}>
            {t.about.cards.map((item, idx) => (
              <article key={idx} className="card">
                <h2 style={{ marginTop: 0, fontSize: '1.2rem', color: '#0f2b5b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={20} color="#15803d" />
                  {item.title}
                </h2>
                <p style={{ marginBottom: 0, color: '#334155' }}>{item.body}</p>
              </article>
            ))}
          </div>

          <div className="disclaimer-banner">
            <AlertCircle size={22} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ display: 'block', marginBottom: '0.35rem' }}>
                {t.about.disclaimerTitle}
              </strong>
              <span>{t.about.disclaimerBody}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
