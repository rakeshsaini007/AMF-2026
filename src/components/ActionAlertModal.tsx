import React from 'react';
import { CheckCircle2, RefreshCw, AlertTriangle } from 'lucide-react';

interface ActionAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'save' | 'update' | 'validation';
  boothNo: string;
  message: string;
}

export const ActionAlertModal: React.FC<ActionAlertModalProps> = ({
  isOpen,
  onClose,
  type,
  boothNo,
  message
}) => {
  if (!isOpen) return null;

  const isUpdate = type === 'update';
  const isValidation = type === 'validation';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden">
        <div
          className={`h-1.5 w-full ${
            isValidation ? 'bg-rose-600' : isUpdate ? 'bg-emerald-600' : 'bg-amber-600'
          }`}
        />

        <div className="p-6 text-center space-y-4">
          <div
            className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center ${
              isValidation
                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                : isUpdate
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : 'bg-amber-50 text-amber-600 border border-amber-200'
            }`}
          >
            {isValidation ? (
              <AlertTriangle className="w-7 h-7" />
            ) : isUpdate ? (
              <RefreshCw className="w-7 h-7" />
            ) : (
              <CheckCircle2 className="w-7 h-7" />
            )}
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">
              {isValidation
                ? 'सभी 6 सुविधाएं अनिवार्य हैं!'
                : isUpdate
                  ? 'डेटा अपडेट सफल!'
                  : 'डेटा सुरक्षित (Save) सफल!'}
            </h3>
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              {isValidation
                ? `बूथ सं० ${boothNo} • अनिवार्य फ़ील्ड सत्यापन`
                : `बूथ सं० ${boothNo} • Google Sheet सिंक`}
            </p>
          </div>

          <div
            className={`border rounded-lg p-3 text-xs leading-relaxed font-medium text-left ${
              isValidation
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {message}
          </div>

          <div className="pt-1">
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer ${
                isValidation
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : isUpdate
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {isValidation ? 'ठीक है, फ़ील्ड भरें (OK)' : 'ठीक है (OK)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
