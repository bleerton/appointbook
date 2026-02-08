import axios from 'axios';

let csrfToken: string | null = null;
let isRefreshing = false;
let refreshSubscribers: Array<() => void> = [];

const apiClient = axios.create({
  baseURL: process.env.NODE_ENV === 'development' ? 'http://localhost:3001/api' : '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable sending cookies with requests
});

// Fetch CSRF token on app load
export async function initializeCsrfToken() {
  try {
    const response = await apiClient.get('/auth/csrf');
    csrfToken = response.data.csrfToken;
    console.debug('CSRF token initialized');
  } catch (error) {
    console.error('Failed to fetch CSRF token:', error);
    // In development, continue without CSRF token
    // In production, this should be a critical error
    if (process.env.NODE_ENV === 'production') {
      console.error('CSRF protection is required in production');
    }
  }
}

// Subscribe to token refresh
function subscribeToRefresh(callback: () => void) {
  refreshSubscribers.push(callback);
}

// Execute all subscribed callbacks
function executeRefreshSubscribers() {
  refreshSubscribers.forEach((callback) => callback());
  refreshSubscribers = [];
}

// Add CSRF token and handle token expiration
apiClient.interceptors.request.use((config) => {
  // Add CSRF token for state-changing requests
  if (csrfToken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(config.method?.toUpperCase() || '')) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

// Handle auth errors and token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const currentPath = window.location.pathname;

    // Handle token expiration
    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'token_expired' &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;

        try {
          // Attempt to refresh the token
          await apiClient.post('/auth/refresh');

          // Refresh successful, execute all pending requests
          executeRefreshSubscribers();
          isRefreshing = false;

          // Retry original request
          return apiClient(originalRequest);
        } catch (refreshError) {
          // Refresh failed, redirect to login only if not already there
          isRefreshing = false;
          if (!currentPath.includes('/login')) {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        }
      } else {
        // Wait for refresh to complete before retrying
        return new Promise((resolve) => {
          subscribeToRefresh(() => {
            resolve(apiClient(originalRequest));
          });
        });
      }
    }

    // Handle other 401 errors
    // Don't redirect to login if:
    // 1. Already on login page
    // 2. It's the /auth/me check on app load (expected when not logged in)
    if (error.response?.status === 401) {
      const isLoginPage = currentPath.includes('/login');
      const isMeEndpoint = originalRequest.url?.includes('/auth/me');

      // Only redirect if we're NOT on login page and it's NOT the initial auth check
      if (!isLoginPage && !isMeEndpoint) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export { apiClient };
