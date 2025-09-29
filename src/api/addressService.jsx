const API_BASE_URL = "https://localhost:7150/api";

/**
 * A private, core helper function to handle all API requests.
 * It abstracts away the fetch logic, headers, and basic error handling.
 * @param {string} endpoint - The specific API endpoint (e.g., "/Auth/Login").
 * @param {string} method - The HTTP method (e.g., "GET", "POST").
 * @param {object} [body=null] - The request body for POST/PUT requests.
 * @param {string} [token=null] - The authentication token.
 * @returns {Promise<object>} The parsed JSON response.
 */
const apiCall = async (endpoint, method, body = null, token = null) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data.message || `API error: ${response.status} ${response.statusText}`;
      throw new Error(errorMessage);
    }
    return data;
  } catch (error) {
    console.error(`Error in ${method} request to ${endpoint}:`, error.message);
    throw error; // Re-throw to allow the calling function to handle it
  }
};

// --- AUTHENTICATION API CALLS ---

/**
 * Handles user login.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<object>} The login response data.
 */
export const loginUser = async (email, password) => {
  return apiCall("/Auth/Login", "POST", { email, password });
};

/**
 * Handles user registration.
 * @param {object} userData - The user data for registration.
 * @returns {Promise<object>} The registration response data.
 */
export const registerUser = async (userData) => {
  return apiCall("/Auth/Register", "POST", userData);
};

// --- USER & ADDRESS API CALLS ---

/**
 * Fetches the user's default address.
 * @param {string} token - The authentication token.
 * @returns {Promise<object|null>} The default address or null if not found.
 */
export const fetchDefaultAddress = async (token) => {
  try {
    const response = await apiCall("/Address/my-addresses", "GET", null, token);
    if (response.success && Array.isArray(response.data)) {
      return response.data.find((addr) => addr.isDefault) || null;
    }
    return null;
  } catch  {
    return null; // Return null on error
  }
};

/**
 * Fetches all product categories.
 * @returns {Promise<object>} The categories list.
 */
export const fetchCategories = async () => {
  return apiCall("/Category/all", "GET");
};