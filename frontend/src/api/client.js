const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function fetchHealth() {
  return request('/health');
}

export function fetchCategories(lang = 'en') {
  return request(`/categories?lang=${encodeURIComponent(lang)}`);
}

export function fetchBeneficiaries(lang = 'en') {
  return request(`/beneficiaries?lang=${encodeURIComponent(lang)}`);
}

export function fetchStates(lang = 'en') {
  return request(`/states?lang=${encodeURIComponent(lang)}`);
}

export function fetchSchemes(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value));
    }
  });
  return request(`/schemes?${qs.toString()}`);
}

export function fetchSchemeBySlug(slug, lang = 'en') {
  return request(`/schemes/${encodeURIComponent(slug)}?lang=${encodeURIComponent(lang)}`);
}

export function fetchSchemeDocuments(slug, lang = 'en') {
  return request(`/schemes/${encodeURIComponent(slug)}/documents?lang=${encodeURIComponent(lang)}`);
}

export function checkEligibility(profile, lang = 'en') {
  return request('/eligibility/check', {
    method: 'POST',
    body: JSON.stringify({ lang, profile }),
  });
}

export function submitContactInquiry(payload) {
  return request('/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
