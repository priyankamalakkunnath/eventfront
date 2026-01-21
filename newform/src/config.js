/**
 * Application Configuration
 * 
 * This file centralizes all configuration settings.
 * For production, update the API_BASE_URL to your deployed backend URL.
 */

// Determine environment
const isDevelopment = import.meta.env.MODE === 'development';
const isProduction = import.meta.env.MODE === 'production';

// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
export const API_URL = `${API_BASE_URL}/api`;

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: `${API_URL}/auth/login/`,
  REGISTER: `${API_URL}/auth/register/`,
  
  // Events
  CREATE_EVENT: `${API_URL}/events/create/`,
  VERIFY_QR: `${API_URL}/events/verify-qr/`,
  ATTENDANCE_REPORT: `${API_URL}/events/attendance/report/`,
  
  // Payments
  CREATE_ORDER: `${API_URL}/payments/create-order/`,
  VERIFY_PAYMENT: `${API_URL}/payments/verify/`,
  CREATE_TICKET_ORDER: `${API_URL}/payments/create-ticket-order/`,
  VERIFY_TICKET: `${API_URL}/payments/verify-ticket/`,
  SAVE_TICKET: `${API_URL}/payments/save-ticket/`,
  
  // Packages
  GET_PACKAGES: `${API_URL}/packages/`,
  PURCHASE_PACKAGE: `${API_URL}/packages/purchase/`,
};

// Razorpay Configuration
export const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_your_key_here';

// App Configuration
export const APP_NAME = 'Eventlog';
export const APP_VERSION = '1.0.0';

// Debug mode
export const DEBUG = isDevelopment;

// Export environment info
export const ENV = {
  isDevelopment,
  isProduction,
  mode: import.meta.env.MODE,
};

// Log configuration in development
if (DEBUG) {
  console.log('📦 Configuration loaded:', {
    API_BASE_URL,
    API_URL,
    ENV,
  });
}

export default {
  API_BASE_URL,
  API_URL,
  API_ENDPOINTS,
  RAZORPAY_KEY,
  APP_NAME,
  APP_VERSION,
  ENV,
};
