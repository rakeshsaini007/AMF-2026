/**
 * Google Apps Script & Google Sheet Configuration
 */

export const STORAGE_KEY_SCRIPT_URL = 'booth_amf_apps_script_url';
export const STORAGE_KEY_AUTO_REFRESH = 'booth_amf_auto_refresh_sec';
export const STORAGE_KEY_SHEET_URL = 'booth_amf_google_sheet_url';

export const DEFAULT_APPS_SCRIPT_URL =
  (import.meta.env.VITE_APPS_SCRIPT_URL as string) ||
  'https://script.google.com/macros/s/AKfycbwv8p_TAKFG9ddPMUzUvR47Q1nhdDEOrvxh_j9v0H7Obq-rvZh9GoPXYZ5A7eCynmQ/exec';

export const DEFAULT_GOOGLE_SHEET_URL =
  (import.meta.env.VITE_GOOGLE_SHEET_URL as string) || '';

export function getAppsScriptUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_APPS_SCRIPT_URL;
  const stored = localStorage.getItem(STORAGE_KEY_SCRIPT_URL);
  if (stored && stored.trim()) return stored.trim();
  return DEFAULT_APPS_SCRIPT_URL;
}

export function setAppsScriptUrl(url: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_SCRIPT_URL, url.trim());
}

export function isValidAppsScriptUrl(url: string): boolean {
  if (!url) return false;
  return url.startsWith('https://script.google.com/macros/s/') && url.includes('/exec');
}

export function isValidGoogleSheetUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'docs.google.com' &&
      parsed.pathname.startsWith('/spreadsheets/')
    );
  } catch {
    return false;
  }
}

export function getGoogleSheetUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_GOOGLE_SHEET_URL;
  const stored = localStorage.getItem(STORAGE_KEY_SHEET_URL);
  if (stored && isValidGoogleSheetUrl(stored)) return stored.trim();
  return isValidGoogleSheetUrl(DEFAULT_GOOGLE_SHEET_URL) ? DEFAULT_GOOGLE_SHEET_URL.trim() : '';
}

export function setGoogleSheetUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const clean = url.trim();
  if (isValidGoogleSheetUrl(clean)) {
    localStorage.setItem(STORAGE_KEY_SHEET_URL, clean);
  }
}
