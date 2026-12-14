import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Landmark, Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../i18n/translations';

export default function Header() {
  const { lang, setLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="tricolor-bar" aria-hidden="true" />
      <div className="container header-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <span className="brand-emblem" aria-hidden="true">
            <Landmark size={22} />
          </span>
          <span className="brand-text-wrap">
            <span className="brand-title">{t.brandName}</span>
            <span className="brand-subtitle">{t.brandTagline}</span>
          </span>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Primary Navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/schemes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            {t.nav.schemes}
          </NavLink>
          <NavLink to="/eligibility" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            {t.nav.eligibility}
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            {t.nav.about}
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={closeMenu}>
            {t.nav.contact}
          </NavLink>
        </nav>

        <div className="header-actions">
          <label className="lang-select-wrap" aria-label={t.nav.languageLabel}>
            <Globe size={16} aria-hidden="true" />
            <select
              className="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label={t.nav.languageLabel}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
