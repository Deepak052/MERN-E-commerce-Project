import axios from 'axios';

const rawBaseUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BASE_URL ||
  'http://localhost:5000/api/v1'
).replace(/\/+$/, '');
const API_BASE_URL = /\/api\/v\d+$/.test(rawBaseUrl)
  ? rawBaseUrl
  : /\/api$/.test(rawBaseUrl)
  ? `${rawBaseUrl}/v1`
  : `${rawBaseUrl}/api/v1`;

const AUTH_ENDPOINTS = [
  '/auth/customer/login',
  '/auth/customer/register',
  '/auth/partner/login',
  '/auth/admin/login',
  '/auth/superadmin/login',
  '/auth/google',
  '/auth/refresh',
  '/auth/logout',
  '/auth/send-otp',
  '/auth/verify-otp',
  '/auth/customer/forgot-password',
  '/auth/customer/reset-password',
];

const isAuthEndpoint = (url = '') => AUTH_ENDPOINTS.some((path) => url.includes(path));

const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem('user');
    return storedUser && storedUser !== 'undefined' ? JSON.parse(storedUser) : null;
  } catch (e) {
    console.error('Failed to parse user from localStorage', e);
    return null;
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Request Interceptor: Attach access token
api.interceptors.request.use(
  (config) => {
    const user = getStoredUser();
    const token = user?.accessToken || user?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise = null;

// Response Interceptor: Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Never intercept auth/login/refresh requests — let the caller show the real error message
    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry ||
      isAuthEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    const user = getStoredUser();
    const refreshToken = user?.refreshToken;

    if (!user && !refreshToken) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_BASE_URL}/auth/refresh`, refreshToken ? { refreshToken } : {}, {
            withCredentials: true,
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const { data } = await refreshPromise;

      if (data && data.accessToken) {
        const updatedUser = { ...user, accessToken: data.accessToken, token: data.accessToken };
        localStorage.setItem('user', JSON.stringify(updatedUser));

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      }

      throw new Error('Refresh response missing access token');
    } catch (refreshError) {
      console.error('🔄 Token refresh failed. Logging out...', refreshError.message);
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return Promise.reject(refreshError);
    }
  }
);

export default api;
