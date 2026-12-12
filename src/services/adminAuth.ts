const ADMIN_VERIFIER_STORAGE_KEY = 'booth_amf_admin_verifier_v1';

interface StoredVerifier {
  salt: string;
  hash: string;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePbkdf2Hash(passcode: string, saltHex: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passcode),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const saltBytes = fromHex(saltHex);
  const bits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(bits));
}

function readLocalVerifier(): StoredVerifier | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_VERIFIER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function checkAdminStatus(
  scriptUrl: string
): Promise<{ configured: boolean; mode: 'appsScript' | 'local' }> {
  if (scriptUrl) {
    try {
      const urlObj = new URL(scriptUrl);
      urlObj.searchParams.set('action', 'adminStatus');
      urlObj.searchParams.set('_t', Date.now().toString());
      const res = await fetch(urlObj.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.status === 'success' && typeof json.adminConfigured === 'boolean') {
          return { configured: json.adminConfigured, mode: 'appsScript' };
        }
      }
    } catch {
      // Fallback to local verifier check if Apps Script is offline or not yet redeployed
    }
  }
  return { configured: readLocalVerifier() !== null, mode: 'local' };
}

export async function setupAdminPasscode(
  scriptUrl: string,
  passcode: string,
  mode: 'appsScript' | 'local'
): Promise<{ success: boolean; message: string; sheetUrl?: string }> {
  const clean = passcode.trim();
  if (clean.length < 6) {
    return { success: false, message: 'Admin पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' };
  }

  if (mode === 'appsScript' && scriptUrl) {
    try {
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ adminAction: 'setup', passcode: clean })
      });
      const json = await res.json();
      if (json.status === 'success' && json.verified) {
        return {
          success: true,
          message: 'Admin पासवर्ड सफलतापूर्वक सेट किया गया!',
          sheetUrl: typeof json.sheetUrl === 'string' ? json.sheetUrl : undefined
        };
      }
      return { success: false, message: json.message || 'Admin पासवर्ड सेट करने में त्रुटि' };
    } catch {
      return { success: false, message: 'सर्वर से संपर्क करने में समस्या आई' };
    }
  }

  const saltBytes = new Uint8Array(16);
  window.crypto.getRandomValues(saltBytes);
  const saltHex = toHex(saltBytes);
  const hashHex = await derivePbkdf2Hash(clean, saltHex);
  window.localStorage.setItem(
    ADMIN_VERIFIER_STORAGE_KEY,
    JSON.stringify({ salt: saltHex, hash: hashHex })
  );
  return { success: true, message: 'Admin पासवर्ड सफलतापूर्वक सेट किया गया!' };
}

export async function verifyAdminPasscode(
  scriptUrl: string,
  passcode: string,
  mode: 'appsScript' | 'local'
): Promise<{ success: boolean; message: string; sheetUrl?: string }> {
  const clean = passcode.trim();
  if (!clean) {
    return { success: false, message: 'कृपया Admin पासवर्ड दर्ज करें।' };
  }

  if (mode === 'appsScript' && scriptUrl) {
    try {
      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ adminAction: 'verify', passcode: clean })
      });
      const json = await res.json();
      if (json.status === 'success' && json.verified) {
        return {
          success: true,
          message: 'Admin लॉगिन सफल!',
          sheetUrl: typeof json.sheetUrl === 'string' ? json.sheetUrl : undefined
        };
      }
      return { success: false, message: json.message || 'गलत Admin पासवर्ड' };
    } catch {
      return { success: false, message: 'सत्यापन करने में समस्या आई' };
    }
  }

  const stored = readLocalVerifier();
  if (!stored) {
    return { success: false, message: 'Admin पासवर्ड अभी सेट नहीं है।' };
  }
  const candidateHash = await derivePbkdf2Hash(clean, stored.salt);
  if (!constantTimeEqual(candidateHash, stored.hash)) {
    return { success: false, message: 'गलत Admin पासवर्ड। कृपया पुनः प्रयास करें।' };
  }
  return { success: true, message: 'Admin लॉगिन सफल!' };
}
