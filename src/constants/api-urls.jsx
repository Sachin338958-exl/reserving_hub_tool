// src/constants/api-urls.js
import environment from "../environments/environments";

export const API_URLS = {
  BASE: environment.apiBaseUrl,
  DATA_DIAGNOSTIC: `${environment.apiBaseUrl}/data-diagnostic`,
  LOGIN: `${environment.apiBaseUrl}/auth/login`,
  REGISTER_SSO: `${environment.apiBaseUrl}/auth/sso`,
  CHECK_EMAIL: `${environment.apiBaseUrl}/auth/check-email`,
  CHECK_PASSWORD: `${environment.apiBaseUrl}/auth/check-password-strength`,
};