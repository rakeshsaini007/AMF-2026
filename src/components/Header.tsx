import React from 'react';
import { ShieldCheck, LogOut, Lock, FileSpreadsheet, ExternalLink } from 'lucide-react';
import { isValidGoogleSheetUrl } from '../config';

interface HeaderProps {
  sheetTitle?: string;
  isAdmin: boolean;
  googleSheetUrl: string;
  onOpenAdminLogin: () => void;
  onAdminLogout: () => void;
  onOpenSheetConfig: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  sheetTitle,
  isAdmin,
  googleSheetUrl,
  onOpenAdminLogin,
  onAdminLogout,
  onOpenSheetConfig
}) => {
  const hasValidSheetUrl = isValidGoogleSheetUrl(googleSheetUrl);

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
      <div className="h-1 bg-gradient-to-r from-amber-600 via-slate-100 to-emerald-600" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-sm tracking-wide shrink-0 border border-slate-800">
              AMF
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
                Booth Facilities Dashboard
              </h1>
              <p className="text-xs text-slate-600 mt-0.5 truncate">
                मतदान केंद्र बुनियादी सुविधाएं (6 अनिवार्य सुविधाएं)
                {sheetTitle ? ` · ${sheetTitle}` : ''}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {isAdmin ? (
              <div className="flex items-center gap-2">
                {hasValidSheetUrl ? (
                  <a
                    href={googleSheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Google Sheet खोलें</span>
                    <ExternalLink className="w-3 h-3 opacity-80" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenSheetConfig}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Google Sheet खोलें</span>
                  </button>
                )}

                <span className="hidden md:inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin सक्रिय</span>
                </span>
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>लॉगआउट</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
