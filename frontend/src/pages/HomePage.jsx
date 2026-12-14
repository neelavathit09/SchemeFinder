import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckSquare,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Search,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import { fetchCategories, fetchSchemes } from '../api/client';
import SchemeCard from '../components/SchemeCard';
import { ErrorBanner, LoadingState } from '../components/StatusViews';
import { useLanguage } from '../context/LanguageContext';

const ICON_MAP = {
  Sprout,
  GraduationCap,
  HeartPulse,
  Users,
  Briefcase,
  Home,
  Landmark,
  ShieldCheck,
};

export default function HomePage() {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [featuredSchemes, setFeaturedSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, schemeRes] = await Promise.all([
        fetchCategories(lang),
        fetchSchemes({ lang, featured: 'true' }),
      ]);
      setCategories(catRes.categories || []);
      setFeaturedSchemes(schemeRes.schemes || []);
    } catch (err) {
      setError(err.message || t.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, [lang]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/schemes?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/schemes');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-badge">
            <ShieldCheck size={16} />
            <span>{t.home.heroBadge}</span>
          </div>
          <h1 className="hero-title">{t.home.heroTitle}</h1>
          <p className="hero-subtitle">{t.home.heroSubtitle}</p>

          <form className="hero-search-form" onSubmit={handleHeroSearch} role="search">
            <div className="hero-search-input-wrap">
              <Search size={20} aria-hidden="true" />
              <input
                type="search"
                className="hero-search-input"
                placeholder={t.home.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t.home.searchPlaceholder}
              />
            </div>
            <button type="submit" className="btn btn-accent">
              {t.home.searchBtn}
            </button>
          </form>

          <div className="hero-cta-row">
            <Link to="/schemes" className="btn btn-light">
              {t.home.exploreBtn}
              <ArrowRight size={17} />
            </Link>
            <Link to="/eligibility" className="btn btn-accent">
              <CheckSquare size={17} />
              {t.home.checkEligBtn}
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.home.categoriesTitle}</h2>
              <p className="section-subtitle">{t.home.categoriesSubtitle}</p>
            </div>
          </div>

          {error && <ErrorBanner message={error} onRetry={loadHomeData} />}
          {loading ? (
            <LoadingState />
          ) : (
            <div className="grid-categories">
              {categories.map((cat) => {
                const IconComp = ICON_MAP[cat.icon_name] || Landmark;
                return (
                  <Link
                    key={cat.slug}
                    to={`/schemes?category=${encodeURIComponent(cat.slug)}`}
                    className="card category-card"
                  >
                    <span className="category-icon-box" aria-hidden="true">
                      <IconComp size={22} />
                    </span>
                    <span className="category-name">{cat.name}</span>
                    <p className="category-desc">{cat.description}</p>
                    <span className="category-count">
                      {cat.scheme_count} {t.home.schemesCountSuffix}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Featured Schemes */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.home.featuredTitle}</h2>
              <p className="section-subtitle">{t.home.featuredSubtitle}</p>
            </div>
            <Link to="/schemes" className="btn btn-outline">
              {t.home.viewAllSchemes}
              <ArrowRight size={16} />
            </Link>
          </div>

          {!loading && !error && (
            <div className="grid-schemes">
              {featuredSchemes.map((scheme) => (
                <SchemeCard key={scheme.slug} scheme={scheme} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.home.howItWorksTitle}</h2>
          </div>
          <div className="grid-3">
            {t.home.howSteps.map((step, idx) => (
              <div key={idx} className="card">
                <h3 style={{ marginTop: 0, color: '#0f2b5b' }}>{step.title}</h3>
                <p style={{ marginBottom: 0, color: '#475569' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
