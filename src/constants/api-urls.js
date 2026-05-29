// src/constants/api-urls.js
import environment from "../environments/environments";

const BASE_AWS = "https://dox7o4zo3n9sn.cloudfront.net/api";

export const API_URLS = {
  BASE: environment.apiBaseUrl,
  DATA_DIAGNOSTIC: `${environment.apiBaseUrl}/data-diagnostic`,
  LOGIN: `${environment.apiBaseUrl}/auth/login`,
  REGISTER_SSO: `${environment.apiBaseUrl}/auth/sso`,
  CHECK_EMAIL: `${environment.apiBaseUrl}/auth/check-email`,
  CHECK_PASSWORD: `${environment.apiBaseUrl}/auth/check-password-strength`,
  VALUATION_PREMIUM_EXPOSURE: `${environment.apiBaseUrl}/valuation/premium-exposure`,
  VALUATION_PREMIUM_EXPOSURE_UPDATE: `${environment.apiBaseUrl}/valuation/premium-exposure/update`,
  VALUATION_PREMIUM_EXPOSURE_MANUAL_INPUT: `${environment.apiBaseUrl}/valuation/premium-exposure/manual-input`,
  VALUATION_PREMIUM_EXPOSURE_DROPDOWN_SELECTION: `${environment.apiBaseUrl}/valuation/premium-exposure/dropdown-selection`,

  
  
  SUMMARY_FILTERS: `${BASE_AWS}/filters`
};