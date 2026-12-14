import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import {
  fetchBeneficiaries,
  fetchCategories,
  fetchSchemes,
} from '../api/client';
import SchemeCard from '../components/SchemeCard';
import { ErrorBanner, LoadingState } from '../components/StatusViews';
import { useLanguage } from '../context/LanguageContext';

export default function BrowseSchemesPage() {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || '');
  const [stateFilter, setStateFilter] = useState(() => searchParams.get('state') || '');
  const [govLevel, setGovLevel] = useState(() => searchParams.get('gov_level') || '');
  const [beneficiary, setBeneficiary] = useState(() => searchParams.get('beneficiary') || '');

  const [categories, setCategories] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load filter metadata
  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(lang), fetchBeneficiaries(lang)])
      .then(([catRes, benRes]) => {
        if (!active) return;
        setCategories(catRes.categories || []);
        setBeneficiaries(benRes.beneficiaries || []);
      })
      .catch(() => {
        // Handled by main schemes call if backend is down
      });
    return () => {
      active = false;
    };
  }, [lang]);

  // Sync URL params when filters change
  useEffect(() => {
    const next = new URLSearchParams();
    if (q.trim()) next.set('q', q.trim());
    if (category) next.set('category', category);
    if (stateFilter) next.set('state', stateFilter);
    if (govLevel) next.set('gov_level', govLevel);
    if (beneficiary) next.set('beneficiary', beneficiary);
    setSearchParams(next, { replace: true });
  }, [q, category, stateFilter, govLevel, beneficiary, setSearchParams]);

  const loadSchemes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchSchemes({
        lang,
        q: q.trim(),
        category,
        state: stateFilter,
        gov_level: govLevel,
        beneficiary,
      });
      setSchemes(res.schemes || []);
    } catch (err) {
      setError(err.message || t.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSchemes();
    }, 150);
    return () => clearTimeout(timer);
  }, [lang, q, category, stateFilter, govLevel, beneficiary]);

  const clearAll = () => {
    setQ('');
    setCategory('');
    setStateFilter('');
    setGovLevel('');
    setBeneficiary('');
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>{t.browse.title}</h1>
          <p>{t.browse.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="filters-panel">
            <div className="filters-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="browse-search">
                  {t.browse.searchLabel}
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="browse-search"
                    type="search"
                    className="form-control"
                    placeholder={t.browse.searchPlaceholder}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="filter-category">
                  {t.browse.categoryLabel}
                </label>
                <select
                  id="filter-category"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">{t.common.all}</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({c.scheme_count})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="filter-state">
                  {t.browse.stateLabel}
                </label>
                <select
                  id="filter-state"
                  className="form-control"
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                >
                  <option value="">{t.common.all}</option>
                  <option value="All India">{t.common.centralGovt} (All India)</option>
                  <option value="Karnataka">{t.common.stateGovt} (Karnataka Only)</option>
                  <option value="Karnataka_All">{t.browse.allIndiaAndKarnataka}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="filter-gov">
                  {t.browse.govLevelLabel}
                </label>
                <select
                  id="filter-gov"
                  className="form-control"
                  value={govLevel}
                  onChange={(e) => setGovLevel(e.target.value)}
                >
                  <option value="">{t.browse.govLevelAll}</option>
                  <option value="CENTRAL">{t.browse.govLevelCentral}</option>
                  <option value="STATE">{t.browse.govLevelState}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="filter-beneficiary">
                  {t.browse.beneficiaryLabel}
                </label>
                <select
                  id="filter-beneficiary"
                  className="form-control"
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                >
                  <option value="">{t.common.all}</option>
                  {beneficiaries.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name} ({b.scheme_count})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <button type="button" className="btn btn-outline" style={{ width: '100%' }} onClick={clearAll}>
                  <RotateCcw size={15} />
                  {t.browse.clearFilters}
                </button>
              </div>
            </div>
          </div>

          {error && <ErrorBanner message={error} onRetry={loadSchemes} />}

          {!loading && !error && (
            <p style={{ fontWeight: 600, color: '#334155', marginBottom: '1rem' }}>
              {t.browse.showingCount.replace('{count}', String(schemes.length))}
            </p>
          )}

          {loading ? (
            <LoadingState />
          ) : schemes.length === 0 && !error ? (
            <div className="status-box">
              <Search size={30} color="#64748b" />
              <h3>{t.browse.noResultsTitle}</h3>
              <p style={{ color: '#64748b' }}>{t.browse.noResultsDesc}</p>
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                {t.browse.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid-schemes">
              {schemes.map((scheme) => (
                <SchemeCard key={scheme.slug} scheme={scheme} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
