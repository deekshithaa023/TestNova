export function getApiBase(): string {
  let rawUrl = (process.env.NEXT_PUBLIC_API_URL || '').trim();

  if (rawUrl) {
    if (!rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')) {
      rawUrl = `https://${rawUrl}`;
    }
    return rawUrl.endsWith('/api/v1') ? rawUrl : `${rawUrl.replace(/\/+$/, '')}/api/v1`;
  }

  // Fallback if NEXT_PUBLIC_API_URL was not set at build time
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:8000/api/v1';
    }
    // In production browser, fall back to relative /api/v1 routed via Next.js proxy rewrite
    return '/api/v1';
  }

  return 'http://localhost:8000/api/v1';
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function getUserRole(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('role');
}

export function getAuthHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const apiBase = getApiBase();
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
    ...(options.headers || {}),
  };

  const response = await fetch(`${apiBase}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = '/login';
    }
  }

  let data: any = {};
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch (e) {
      data = { detail: `Invalid JSON response from server (Status ${response.status})` };
    }
  } else {
    const text = await response.text();
    data = { detail: text || `Server error (${response.status} ${response.statusText})` };
  }

  if (!response.ok) {
    throw new Error(data.detail || `Server error (${response.status})`);
  }

  return data;
}

export const API_BASE = getApiBase();
