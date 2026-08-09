import axios, { AxiosRequestConfig } from 'axios';

const api = axios.create({
  // All requests go through the Next.js BFF proxy which injects the Bearer token server-side
  baseURL: '/api/backend',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Track whether a token refresh is already in flight to avoid loops
let isRefreshing = false;
let pendingRequests: Array<(token: string | null) => void> = [];

function onRefreshResolved(token: string | null) {
  pendingRequests.forEach((cb) => cb(token));
  pendingRequests = [];
}

api.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (
      body !== null &&
      typeof body === 'object' &&
      'success' in body &&
      'data' in body
    ) {
      response.data = body.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      // Do not attempt to refresh if this IS the refresh call
      const isRefreshCall =
        typeof originalRequest.url === 'string' &&
        originalRequest.url.includes('/auth/v1/refresh-token');
      if (isRefreshCall) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue while a refresh is already in flight
        return new Promise((resolve, reject) => {
          pendingRequests.push((token) => {
            if (token) {
              resolve(api(originalRequest));
            } else {
              reject(error);
            }
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshRes = await fetch('/api/auth/refresh', { method: 'POST' });

        if (refreshRes.ok) {
          isRefreshing = false;
          onRefreshResolved('refreshed');
          // Retry the original request (proxy will pick up the new cookie automatically)
          return api(originalRequest);
        } else {
          // Refresh failed — clear tokens and redirect to login
          isRefreshing = false;
          onRefreshResolved(null);
          await fetch('/api/auth/clear-token', { method: 'POST' });
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }
      } catch {
        isRefreshing = false;
        onRefreshResolved(null);
        await fetch('/api/auth/clear-token', { method: 'POST' });
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
