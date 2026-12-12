import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Building2,
  MapPin,
  Accessibility,
  Droplets,
  Zap,
  Armchair,
  Bath,
  Umbrella
} from 'lucide-react';
import { PollingBooth, FacilityKey, FacilityStatus } from '../types';
import { MANDATORY_FACILITIES } from '../data/initialData';

interface InspectionModalProps {
  booth: PollingBooth | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedBooth: PollingBooth) => void;
}

export const InspectionModal: React.FC<InspectionModalProps> = ({
  booth,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<PollingBooth | null>(booth);

  useEffect(() => {
    setFormData(booth ? { ...booth } : null);
  }, [booth]);

  if (!isOpen || !formData) return null;

  const handleFacilityChange = (key: FacilityKey, status: FacilityStatus) => {
    setFormData(prev => (prev ? { ...prev, [key]: status } : null));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const getFacilityIcon = (key: FacilityKey) => {
    switch (key) {
      case 'ramp':
        return <Accessibility className="w-4 h-4 text-amber-700" />;
      case 'water':
        return <Droplets className="w-4 h-4 text-blue-600" />;
      case 'electricity':
        return <Zap className="w-4 h-4 text-amber-500" />;
      case 'furniture':
        return <Armchair className="w-4 h-4 text-slate-700" />;
      case 'toilet':
        return <Bath className="w-4 h-4 text-emerald-600" />;
      case 'shed':
        return <Umbrella className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col border border-slate-200 overflow-hidden">
        <div className="p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold tabular-nums">
                बूथ सं० {formData.boothNo}
              </span>
              <span className="text-slate-300 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-400" />
                {formData.constituency}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold mt-1 text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{formData.boothName}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm">
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs border-b pb-1">
              6 अनिवार्य सुविधाएं स्थिति (6 Mandatory Facilities):
            </h3>

            <div className="space-y-2">
              {MANDATORY_FACILITIES.map(facility => {
                const current = formData[facility.key];
                return (
                  <div
                    key={facility.key}
                    className="p-2.5 rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50"
                  >
                    <div className="flex items-center gap-2">
                      {getFacilityIcon(facility.key)}
                      <div>
                        <span className="font-bold text-slate-900">{facility.hindiName}</span>
                        <span className="text-[11px] text-slate-500 ml-1.5 hidden sm:inline">
                          ({facility.englishName})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(['उपलब्ध', 'मरम्मत योग्य', 'अनुपलब्ध'] as FacilityStatus[]).map(statusOpt => (
                        <button
                          key={statusOpt}
                          type="button"
                          onClick={() => handleFacilityChange(facility.key, statusOpt)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                            current === statusOpt
                              ? statusOpt === 'उपलब्ध'
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : statusOpt === 'मरम्मत योग्य'
                                  ? 'bg-amber-600 text-white border-amber-700'
                                  : 'bg-rose-600 text-white border-rose-700'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {statusOpt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">टिप्पणी:</label>
            <textarea
              rows={2}
              value={formData.remarks || ''}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              placeholder="टिप्पणी दर्ज करें..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              रद्द करें
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>विवरण सुरक्षित करें</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
