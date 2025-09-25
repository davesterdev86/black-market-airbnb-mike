/**
 * API Client for interacting with the backend server
 */

// Base URL for API endpoints - configurable via environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Configuration from environment variables
const API_CONFIG = {
  baseUrl: API_BASE_URL,
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '10000', 10),
  retryAttempts: parseInt(import.meta.env.VITE_API_RETRY_ATTEMPTS || '3', 10),
  enableLogging: import.meta.env.VITE_API_ENABLE_LOGGING === 'true',
} as const;

// Helper for making API requests with proper headers and error handling
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  // Get token from localStorage if available
  const token = localStorage.getItem('auth_token');

  // Set default headers
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  // Create AbortController for timeout handling
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

  try {
    if (API_CONFIG.enableLogging) {
      console.log(`[API] ${options.method || 'GET'} ${API_CONFIG.baseUrl}${endpoint}`);
    }

    const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // If the response is not ok, throw an error
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error = new Error(errorData.detail || `API Error: ${response.status}`);

      if (API_CONFIG.enableLogging) {
        console.error(`[API Error] ${response.status}:`, error.message);
      }

      throw error;
    }

    // If the response is 204 No Content, return null
    if (response.status === 204) {
      return null;
    }

    // Parse JSON response
    const data = await response.json();

    if (API_CONFIG.enableLogging) {
      console.log(`[API Success] ${options.method || 'GET'} ${endpoint}`, data);
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        const timeoutError = new Error(`Request timeout after ${API_CONFIG.timeout}ms`);
        console.error('API Request Timeout:', timeoutError);
        throw timeoutError;
      }
    }

    console.error('API Request Error:', error);
    throw error;
  }
}

// Export convenience methods for different HTTP methods
export const api = {
  get: (endpoint: string, params = {}) => {
    const queryString = Object.entries(params)
      .filter(([_, value]) => value !== undefined && value !== null)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
      .join('&');

    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return apiRequest(url);
  },

  post: (endpoint: string, data: any) => {
    return apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  put: (endpoint: string, data: any) => {
    return apiRequest(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  patch: (endpoint: string, data: any) => {
    return apiRequest(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete: (endpoint: string) => {
    return apiRequest(endpoint, {
      method: 'DELETE',
    });
  },
};

export default api;
