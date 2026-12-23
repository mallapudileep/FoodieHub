// Automatically uses http://localhost:8000 locally, and relative paths on Vercel
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:8000');

function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

export async function fetchWithCsrf(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  let csrfToken = getCookie('csrftoken');

  // Obtain CSRF cookie from the backend if it is not present in document.cookie
  if (!csrfToken && !endpoint.includes('/api/auth/csrf/')) {
    try {
      const csrfRes = await fetch(`${BASE_URL}/api/auth/csrf/`, { credentials: 'include' });
      const csrfData = await csrfRes.json();
      csrfToken = csrfData.csrfToken || getCookie('csrftoken');
    } catch (err) {
      console.warn('Could not initialize CSRF token:', err);
    }
  }

  const defaultHeaders = {
    'Accept': 'application/json',
    ...(csrfToken ? { 'X-CSRFToken': csrfToken } : {})
  };

  // Do not set Content-Type header when uploading FormData so browser computes the boundary
  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    credentials: 'include',
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  };

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    let errorMessage = 'Request failed';
    if (data.error) {
      errorMessage = data.error;
    } else if (data.detail) {
      errorMessage = data.detail;
    } else if (typeof data === 'object' && Object.keys(data).length > 0) {
      const firstKey = Object.keys(data)[0];
      const val = data[firstKey];
      errorMessage = Array.isArray(val) ? `${firstKey}: ${val[0]}` : `${firstKey}: ${val}`;
    }
    throw new Error(errorMessage);
  }

  return data;
}