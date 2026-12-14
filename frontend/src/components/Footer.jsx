import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3>{t.brandName}</h3>
            <p>{t.footer.desc}</p>
          </div>
          <div>
            <h4>{t.footer.quickLinks}</h4>
            <ul className="footer-links">
              <li><Link to="/">{t.nav.home}</Link></li>
              <li><Link to="/schemes">{t.nav.schemes}</Link></li>
              <li><Link to="/eligibility">{t.nav.eligibility}</Link></li>
              <li><Link to="/about">{t.nav.about}</Link></li>
              <li><Link to="/contact">{t.nav.contact}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{t.footer.noticeTitle}</h4>
            <p>{t.footer.noticeBody}</p>
          </div>
        </div>
        <div className="footer-bottom">{t.footer.copyright}</div>
      </div>
    </footer>
  );
}
