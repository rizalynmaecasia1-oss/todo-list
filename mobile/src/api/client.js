import { API_URL } from '../config';

let authToken = null;
let unauthorizedHandler = null;

// Token is attached automatically to every request.
export const setAuthToken = (token) => {
  authToken = token;
};

// Called when the API answers 401 for a logged-in user (expired/revoked token).
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = network problem
    this.errors = errors; // Laravel validation errors: { field: ['msg'] }
  }
}

async function request(method, path, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let json = null;
    try {
      json = await response.json();
    } catch {
      // empty or non-JSON body
    }

    if (!response.ok) {
      if (response.status === 401 && authToken && unauthorizedHandler) {
        unauthorizedHandler();
      }
      throw new ApiError(
        json?.message || `Request failed (${response.status}).`,
        response.status,
        json?.errors || {}
      );
    }

    return json;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error?.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Please try again.');
    }
    throw new ApiError('Cannot reach the server. Check your internet connection and API URL.');
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body ?? {}),
  put: (path, body) => request('PUT', path, body ?? {}),
  patch: (path, body) => request('PATCH', path, body ?? {}),
  delete: (path) => request('DELETE', path),
};
