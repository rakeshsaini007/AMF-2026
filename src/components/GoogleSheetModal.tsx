import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, ExternalLink, X } from 'lucide-react';
import { isValidGoogleSheetUrl } from '../config';

interface GoogleSheetModalProps {
  isOpen: boolean;
  currentSheetUrl: string;
  onClose: () => void;
  onSaveSheetUrl: (url: string) => void;
}

export const GoogleSheetModal: React.FC<GoogleSheetModalProps> = ({
  isOpen,
  currentSheetUrl,
  onClose,
  onSaveSheetUrl
}) => {
  const [urlInput, setUrlInput] = useState<string>(currentSheetUrl);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setUrlInput(currentSheetUrl);
      setError('');
    }
  }, [isOpen, currentSheetUrl]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = urlInput.trim();
    if (!isValidGoogleSheetUrl(clean)) {
      setError('कृपया मान्य Google Spreadsheet URL दर्ज करें (https://docs.google.com/spreadsheets/...)');
      return;
    }
    onSaveSheetUrl(clean);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
        <div className="p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold">Google Sheet लिंक सेट करें</h2>
              <p className="text-xs text-slate-300">केवल Admin के लिए Google Sheet नेविगेशन</p>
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

        <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="google-sheet-url-input" className="block text-xs font-bold text-slate-700">
              Google Spreadsheet URL:
            </label>
            <input
              id="google-sheet-url-input"
              type="url"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setError('');
              }}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              autoFocus
              required
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <p className="text-[11px] text-slate-500">
              एक बार सेट करने पर आप सीधे हेडर बटन से Google Sheet खोल सकेंगे।
            </p>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          {isValidGoogleSheetUrl(urlInput) && (
            <a
              href={urlInput.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 px-3 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-100 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>पूर्वावलोकन: नई टैब में शीट खोलें</span>
            </a>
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              लिंक सुरक्षित करें
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
