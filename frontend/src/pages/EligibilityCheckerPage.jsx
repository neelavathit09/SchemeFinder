import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { checkEligibility } from '../api/client';
import { ErrorBanner } from '../components/StatusViews';
import { useLanguage } from '../context/LanguageContext';

const INITIAL_PROFILE = {
  age: '',
  gender: '',
  marital_status: '',
  occupation: '',
  annual_income: '',
  state: '',
  caste_category: '',
  education_level: '',
  residence_area: '',
  owns_pucca_house: '',
  ration_card_type: '',
  is_income_tax_payer: '',
  is_govt_employee: '',
  owns_agricultural_land: '',
  land_area_acres: '',
  has_savings_bank_account: '',
  is_pregnant_or_lactating: '',
  is_household_head: '',
  has_existing_lpg: '',
  has_girl_child_under_10: '',
  has_bpl_girl_child_born_after_2006: '',
  class_12_top_20_percentile: '',
  pursuing_regular_degree: '',
  denied_govt_hostel_and_5km_away: '',
  has_fruits_id: '',
  grows_notified_crop: '',
  has_vending_certificate: '',
  runs_non_farm_micro_enterprise: '',
  graduated_past_year_unemployed_6m: '',
  has_domestic_electricity_meter: '',
  has_disability: '',
  has_eshram_or_mgnrega_card: '',
};

const SAMPLE_PROFILES = {
  student: {
    ...INITIAL_PROFILE,
    age: '19',
    gender: 'female',
    marital_status: 'single',
    occupation: 'student',
    annual_income: '95000',
    state: 'Karnataka',
    caste_category: '2A',
    education_level: 'undergraduate',
    residence_area: 'rural',
    owns_pucca_house: 'true',
    ration_card_type: 'BPL',
    is_income_tax_payer: 'false',
    is_govt_employee: 'false',
    owns_agricultural_land: 'false',
    has_savings_bank_account: 'true',
    is_pregnant_or_lactating: 'false',
    is_household_head: 'false',
    has_existing_lpg: 'true',
    has_girl_child_under_10: 'false',
    has_bpl_girl_child_born_after_2006: 'false',
    class_12_top_20_percentile: 'true',
    pursuing_regular_degree: 'true',
    denied_govt_hostel_and_5km_away: 'true',
    has_domestic_electricity_meter: 'true',
    has_disability: 'false',
    has_eshram_or_mgnrega_card: 'false',
  },
  farmer: {
    ...INITIAL_PROFILE,
    age: '44',
    gender: 'male',
    marital_status: 'married',
    occupation: 'farmer',
    annual_income: '140000',
    state: 'Karnataka',
    caste_category: 'OBC',
    education_level: '10th_pass',
    residence_area: 'rural',
    owns_pucca_house: 'true',
    ration_card_type: 'BPL',
    is_income_tax_payer: 'false',
    is_govt_employee: 'false',
    owns_agricultural_land: 'true',
    land_area_acres: '2.5',
    has_savings_bank_account: 'true',
    has_girl_child_under_10: 'false',
    has_bpl_girl_child_born_after_2006: 'false',
    has_fruits_id: 'true',
    grows_notified_crop: 'true',
    has_domestic_electricity_meter: 'true',
    has_disability: 'false',
    has_eshram_or_mgnrega_card: 'false',
  },
  woman: {
    ...INITIAL_PROFILE,
    age: '32',
    gender: 'female',
    marital_status: 'married',
    occupation: 'self_employed',
    annual_income: '110000',
    state: 'Karnataka',
    caste_category: 'SC',
    education_level: '12th_pass',
    residence_area: 'urban',
    owns_pucca_house: 'true',
    ration_card_type: 'BPL',
    is_income_tax_payer: 'false',
    is_govt_employee: 'false',
    owns_agricultural_land: 'false',
    has_savings_bank_account: 'true',
    is_pregnant_or_lactating: 'false',
    is_household_head: 'true',
    has_existing_lpg: 'false',
    has_girl_child_under_10: 'true',
    has_bpl_girl_child_born_after_2006: 'true',
    runs_non_farm_micro_enterprise: 'true',
    has_domestic_electricity_meter: 'true',
    has_disability: 'false',
    has_eshram_or_mgnrega_card: 'true',
  },
  senior: {
    ...INITIAL_PROFILE,
    age: '71',
    gender: 'male',
    marital_status: 'married',
    occupation: 'retired',
    annual_income: '28000',
    state: 'Karnataka',
    caste_category: 'General',
    education_level: 'below_10th',
    residence_area: 'rural',
    owns_pucca_house: 'true',
    ration_card_type: 'BPL',
    is_income_tax_payer: 'false',
    is_govt_employee: 'false',
    owns_agricultural_land: 'false',
    has_savings_bank_account: 'true',
    has_girl_child_under_10: 'false',
    has_bpl_girl_child_born_after_2006: 'false',
    has_domestic_electricity_meter: 'true',
    has_disability: 'false',
    has_eshram_or_mgnrega_card: 'false',
  },
  lowIncome: {
    ...INITIAL_PROFILE,
    age: '35',
    gender: 'male',
    marital_status: 'married',
    occupation: 'unorganized_worker',
    annual_income: '30000',
    state: 'Karnataka',
    caste_category: 'ST',
    education_level: '10th_pass',
    residence_area: 'rural',
    owns_pucca_house: 'false',
    ration_card_type: 'AAY',
    is_income_tax_payer: 'false',
    is_govt_employee: 'false',
    owns_agricultural_land: 'false',
    has_savings_bank_account: 'true',
    has_girl_child_under_10: 'false',
    has_bpl_girl_child_born_after_2006: 'false',
    runs_non_farm_micro_enterprise: 'false',
    has_domestic_electricity_meter: 'true',
    has_disability: 'false',
    has_eshram_or_mgnrega_card: 'true',
  },
};

export default function EligibilityCheckerPage() {
  const { lang, t } = useLanguage();
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [validationErrors, setValidationErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [resultData, setResultData] = useState(null);

  const updateField = (name, value) => {
    setProfile((prev) => ({ ...prev, [name]: value }));
    setValidationErrors((prev) => {
      if (!prev[name]) return prev;
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
  };

  const renderBooleanSelect = (fieldName) => (
    <div className="form-group" key={fieldName}>
      <label className="form-label" htmlFor={`elig-${fieldName}`}>
        {t.eligibility.fields[fieldName]}
      </label>
      <select
        id={`elig-${fieldName}`}
        className="form-control"
        value={profile[fieldName]}
        onChange={(e) => updateField(fieldName, e.target.value)}
      >
        <option value="">{t.common.skipUnknown}</option>
        <option value="true">{t.common.yes}</option>
        <option value="false">{t.common.no}</option>
      </select>
    </div>
  );

  const renderOptionSelect = (fieldName, optionKeys) => (
    <div className="form-group" key={fieldName}>
      <label className="form-label" htmlFor={`elig-${fieldName}`}>
        {t.eligibility.fields[fieldName]}
      </label>
      <select
        id={`elig-${fieldName}`}
        className="form-control"
        value={profile[fieldName]}
        onChange={(e) => updateField(fieldName, e.target.value)}
      >
        <option value="">{t.common.skipUnknown}</option>
        {optionKeys.map((k) => (
          <option key={k} value={k}>
            {t.eligibility.options[fieldName][k]}
          </option>
        ))}
      </select>
    </div>
  );

  const validateClient = () => {
    const errs = {};
    if (profile.age !== '') {
      const a = Number(profile.age);
      if (Number.isNaN(a) || a < 0 || a > 120) {
        errs.age = t.eligibility.validationAge;
      }
    }
    if (profile.annual_income !== '') {
      const inc = Number(profile.annual_income);
      if (Number.isNaN(inc) || inc < 0) {
        errs.annual_income = t.eligibility.validationIncome;
      }
    }
    if (profile.land_area_acres !== '') {
      const land = Number(profile.land_area_acres);
      if (Number.isNaN(land) || land < 0) {
        errs.land_area_acres = t.eligibility.validationLand;
      }
    }
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const runEligibilityCheck = async (targetProfile) => {
    setLoading(true);
    setApiError('');
    try {
      const res = await checkEligibility(targetProfile, lang);
      setResultData(res);
    } catch (err) {
      if (err.data && err.data.errors) {
        setValidationErrors(err.data.errors);
      } else {
        setApiError(err.message || t.common.errorGeneric);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateClient()) return;
    await runEligibilityCheck(profile);
  };

  const loadSample = async (sampleKey) => {
    const sample = SAMPLE_PROFILES[sampleKey];
    setProfile(sample);
    setValidationErrors({});
    await runEligibilityCheck(sample);
  };

  const handleReset = () => {
    setProfile(INITIAL_PROFILE);
    setValidationErrors({});
    setApiError('');
    setResultData(null);
  };

  // Conditional visibility flags
  const isFemale = profile.gender === 'female';
  const isStudent = profile.occupation === 'student';
  const isFarmer = profile.occupation === 'farmer' || profile.owns_agricultural_land === 'true';
  const isStreetVendor = profile.occupation === 'street_vendor';
  const isUnemployed = profile.occupation === 'unemployed';
  const isKarnataka = profile.state === 'Karnataka';
  const isBplOrAay = profile.ration_card_type === 'BPL' || profile.ration_card_type === 'AAY';
  const isBusinessCandidate = ['self_employed', 'street_vendor', 'unorganized_worker', 'homemaker'].includes(
    profile.occupation
  );

  const renderSchemeResultList = (items, type) => {
    if (!items || items.length === 0) {
      return <p style={{ color: '#64748b', marginTop: 0 }}>{t.eligibility.noneInCategory}</p>;
    }
    return items.map((item) => (
      <article key={item.slug} className="card elig-result-card">
        <div className="badge-row" style={{ marginBottom: '0.5rem' }}>
          <span className={`badge ${item.government_level === 'CENTRAL' ? 'badge-central' : 'badge-state'}`}>
            {item.government_level === 'CENTRAL' ? t.common.centralGovt : t.common.stateGovt}
          </span>
          <span className="badge badge-category">{item.category_name}</span>
          <span className="badge badge-category">{item.state_availability_label}</span>
        </div>

        <h4 style={{ margin: '0 0 0.35rem', color: '#0f2b5b' }}>{item.name}</h4>
        <p style={{ margin: '0 0 0.65rem', color: '#334155', fontSize: '0.92rem' }}>
          {item.reason_summary}
        </p>

        {item.satisfied_conditions && item.satisfied_conditions.length > 0 && (
          <div style={{ marginBottom: '0.55rem' }}>
            <strong style={{ fontSize: '0.84rem', color: '#15803d' }}>
              {t.eligibility.satisfiedLabel}:
            </strong>
            <ul className="criteria-list">
              {item.satisfied_conditions.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        )}

        {type === 'needs_more_info' && item.missing_conditions && item.missing_conditions.length > 0 && (
          <div style={{ marginBottom: '0.55rem' }}>
            <strong style={{ fontSize: '0.84rem', color: '#b45309' }}>
              {t.eligibility.missingLabel}:
            </strong>
            <ul className="criteria-list">
              {item.missing_conditions.map((m, idx) => (
                <li key={idx}>
                  <strong>{m.label}</strong> — {m.prompt}
                </li>
              ))}
            </ul>
          </div>
        )}

        {type === 'does_not_match' && item.failed_conditions && item.failed_conditions.length > 0 && (
          <div style={{ marginBottom: '0.55rem' }}>
            <strong style={{ fontSize: '0.84rem', color: '#b91c1c' }}>
              {t.eligibility.failedLabel}:
            </strong>
            <ul className="criteria-list">
              {item.failed_conditions.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ marginTop: '0.75rem' }}>
          <Link to={`/schemes/${item.slug}`} className="btn btn-outline btn-sm">
            {t.common.viewDetails}
            <ArrowRight size={14} />
          </Link>
        </div>
      </article>
    ));
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>{t.eligibility.title}</h1>
          <p>{t.eligibility.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="disclaimer-banner" role="note">
            <ShieldAlert size={22} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{t.eligibility.disclaimer}</span>
          </div>

          <div className="sample-profiles-bar">
            <strong style={{ fontSize: '0.9rem', color: '#0f2b5b' }}>
              <UserCheck size={16} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
              {t.eligibility.sampleProfilesTitle}:
            </strong>
            {Object.entries(t.eligibility.samples).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => loadSample(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <form className="card" onSubmit={handleSubmit} noValidate style={{ marginBottom: '2rem' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem', color: '#0f2b5b' }}>
              {t.eligibility.sectionBasic}
            </h2>
            <div className="filters-grid" style={{ marginBottom: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="elig-age">
                  {t.eligibility.fields.age}
                </label>
                <input
                  id="elig-age"
                  type="number"
                  min="0"
                  max="120"
                  className="form-control"
                  value={profile.age}
                  onChange={(e) => updateField('age', e.target.value)}
                />
                {validationErrors.age && <span className="form-error">{validationErrors.age}</span>}
              </div>

              {renderOptionSelect('gender', ['female', 'male', 'transgender', 'other'])}
              {renderOptionSelect('marital_status', ['single', 'married', 'widowed', 'divorced'])}
              {renderOptionSelect('occupation', [
                'student',
                'farmer',
                'agricultural_laborer',
                'unemployed',
                'street_vendor',
                'self_employed',
                'unorganized_worker',
                'homemaker',
                'salaried_private',
                'govt_employee',
                'retired',
              ])}
              {renderOptionSelect('state', [
                'Karnataka',
                'Andhra Pradesh',
                'Maharashtra',
                'Tamil Nadu',
                'Kerala',
                'Delhi',
                'Uttar Pradesh',
                'Other Indian State',
              ])}
              {renderOptionSelect('caste_category', [
                'General',
                'OBC',
                'Cat-1',
                '2A',
                '2B',
                '3A',
                '3B',
                'SC',
                'ST',
              ])}
              {renderOptionSelect('education_level', [
                'below_10th',
                '10th_pass',
                '12th_pass',
                'iti',
                'diploma',
                'undergraduate',
                'postgraduate',
              ])}
            </div>

            <h2 style={{ fontSize: '1.15rem', color: '#0f2b5b' }}>
              {t.eligibility.sectionSocio}
            </h2>
            <div className="filters-grid" style={{ marginBottom: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="elig-annual_income">
                  {t.eligibility.fields.annual_income}
                </label>
                <input
                  id="elig-annual_income"
                  type="number"
                  min="0"
                  step="1000"
                  className="form-control"
                  value={profile.annual_income}
                  onChange={(e) => updateField('annual_income', e.target.value)}
                />
                {validationErrors.annual_income && (
                  <span className="form-error">{validationErrors.annual_income}</span>
                )}
              </div>

              {renderOptionSelect('residence_area', ['urban', 'rural'])}
              {renderOptionSelect('ration_card_type', ['AAY', 'BPL', 'APL', 'NONE'])}
              {renderBooleanSelect('owns_pucca_house')}
              {renderBooleanSelect('is_income_tax_payer')}
              {renderBooleanSelect('is_govt_employee')}
              {renderBooleanSelect('owns_agricultural_land')}
              {renderBooleanSelect('has_savings_bank_account')}
            </div>

            <h2 style={{ fontSize: '1.15rem', color: '#0f2b5b' }}>
              {t.eligibility.sectionConditional}
            </h2>
            <div className="filters-grid" style={{ marginBottom: '1.5rem' }}>
              {isFarmer && (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="elig-land_area_acres">
                      {t.eligibility.fields.land_area_acres}
                    </label>
                    <input
                      id="elig-land_area_acres"
                      type="number"
                      min="0"
                      step="0.1"
                      className="form-control"
                      value={profile.land_area_acres}
                      onChange={(e) => updateField('land_area_acres', e.target.value)}
                    />
                    {validationErrors.land_area_acres && (
                      <span className="form-error">{validationErrors.land_area_acres}</span>
                    )}
                  </div>
                  {renderBooleanSelect('grows_notified_crop')}
                  {isKarnataka && renderBooleanSelect('has_fruits_id')}
                </>
              )}

              {isFemale && (
                <>
                  {renderBooleanSelect('is_pregnant_or_lactating')}
                  {renderBooleanSelect('is_household_head')}
                  {renderBooleanSelect('has_existing_lpg')}
                </>
              )}

              {isStudent && (
                <>
                  {renderBooleanSelect('class_12_top_20_percentile')}
                  {renderBooleanSelect('pursuing_regular_degree')}
                  {isKarnataka && renderBooleanSelect('denied_govt_hostel_and_5km_away')}
                </>
              )}

              {isStreetVendor && renderBooleanSelect('has_vending_certificate')}
              {isBusinessCandidate && renderBooleanSelect('runs_non_farm_micro_enterprise')}
              {isUnemployed && isKarnataka && renderBooleanSelect('graduated_past_year_unemployed_6m')}
              {isKarnataka && renderBooleanSelect('has_domestic_electricity_meter')}
              {isBplOrAay && renderBooleanSelect('has_bpl_girl_child_born_after_2006')}
              {renderBooleanSelect('has_girl_child_under_10')}
              {renderBooleanSelect('has_eshram_or_mgnrega_card')}
              {renderBooleanSelect('has_disability')}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? t.eligibility.checkingBtn : t.eligibility.submitBtn}
              </button>
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                <RotateCcw size={15} />
                {t.eligibility.resetBtn}
              </button>
            </div>
          </form>

          {apiError && <ErrorBanner message={apiError} />}

          {resultData && (
            <div>
              <h2 className="section-title" style={{ marginBottom: '1rem' }}>
                {t.eligibility.resultsTitle}
              </h2>

              <div className="disclaimer-banner" role="note">
                <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{resultData.disclaimer}</span>
              </div>

              {/* 1. Matches Recorded Criteria */}
              <div className="eligibility-group-card">
                <div className="eligibility-group-header elig-header-matches">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={20} />
                    {resultData.category_labels?.matches || t.eligibility.catMatches}
                  </span>
                  <span>{resultData.summary.matches_count}</span>
                </div>
                {renderSchemeResultList(resultData.results.matches, 'matches')}
              </div>

              {/* 2. Needs More Information */}
              <div className="eligibility-group-card">
                <div className="eligibility-group-header elig-header-info">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <HelpCircle size={20} />
                    {resultData.category_labels?.needs_more_info || t.eligibility.catNeedsInfo}
                  </span>
                  <span>{resultData.summary.needs_more_info_count}</span>
                </div>
                {renderSchemeResultList(resultData.results.needs_more_info, 'needs_more_info')}
              </div>

              {/* 3. Does Not Match Recorded Criteria */}
              <div className="eligibility-group-card">
                <div className="eligibility-group-header elig-header-no">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <XCircle size={20} />
                    {resultData.category_labels?.does_not_match || t.eligibility.catDoesNotMatch}
                  </span>
                  <span>{resultData.summary.does_not_match_count}</span>
                </div>
                {renderSchemeResultList(resultData.results.does_not_match, 'does_not_match')}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
