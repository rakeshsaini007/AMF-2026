import React, { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, X, ShieldCheck } from 'lucide-react';
import { checkAdminStatus, setupAdminPasscode, verifyAdminPasscode } from '../services/adminAuth';

interface AdminAuthModalProps {
  isOpen: boolean;
  scriptUrl: string;
  onClose: () => void;
  onAuthenticated: (sheetUrl?: string) => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  scriptUrl,
  onClose,
  onAuthenticated
}) => {
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const [isConfigured, setIsConfigured] = useState<boolean>(true);
  const [mode, setMode] = useState<'appsScript' | 'local'>('local');
  const [passcode, setPasscode] = useState<string>('');
  const [confirmPasscode, setConfirmPasscode] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsChecking(true);
    setError('');
    setPasscode('');
    setConfirmPasscode('');

    checkAdminStatus(scriptUrl)
      .then(res => {
        if (!active) return;
        setIsConfigured(res.configured);
        setMode(res.mode);
      })
      .finally(() => {
        if (active) setIsChecking(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, scriptUrl]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isConfigured) {
      if (passcode.trim().length < 6) {
        setError('पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।');
        return;
      }
      if (passcode !== confirmPasscode) {
        setError('दोनों पासवर्ड मेल नहीं खा रहे हैं।');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await setupAdminPasscode(scriptUrl, passcode, mode);
        if (res.success) {
          onAuthenticated(res.sheetUrl);
          onClose();
        } else {
          setError(res.message);
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyAdminPasscode(scriptUrl, passcode, mode);
      if (res.success) {
        onAuthenticated(res.sheetUrl);
        onClose();
      } else {
        setError(res.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
        <div className="p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {isConfigured ? 'Admin लॉगिन' : 'Admin पासवर्ड सेटअप'}
              </h2>
              <p className="text-xs text-slate-300">
                सारांश सांख्यिकी अनुभाग केवल Admin के लिए है
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {isChecking ? (
            <p className="text-xs text-slate-600 text-center py-4">Admin स्थिति की जांच हो रही है...</p>
          ) : (
            <>
              {!isConfigured && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  पहली बार उपयोग: सारांश सांख्यिकी को सुरक्षित रखने के लिए अपना नया Admin पासवर्ड (कम से कम 6 अक्षर) सेट करें।
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-passcode-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  {isConfigured ? 'Admin पासवर्ड दर्ज करें:' : 'नया Admin पासवर्ड:'}
                </label>
                <div className="relative">
                  <input
                    id="admin-passcode-input"
                    type={showPassword ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="पासवर्ड दर्ज करें..."
                    autoFocus
                    required
                    minLength={isConfigured ? 1 : 6}
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {!isConfigured && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-passcode-confirm"
                    className="block text-xs font-bold text-slate-700"
                  >
                    पासवर्ड की पुष्टि करें:
                  </label>
                  <input
                    id="admin-passcode-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="पासवर्ड पुनः दर्ज करें..."
                    required
                    minLength={6}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}

              {error && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                  {error}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting
                    ? 'प्रतीक्षा करें...'
                    : isConfigured
                      ? 'Admin लॉगिन करें'
                      : 'पासवर्ड सेट व लॉगिन करें'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
