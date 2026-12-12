import React from 'react';
import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Accessibility,
  Droplets,
  Zap,
  Armchair,
  Bath,
  Umbrella,
  Save,
  RefreshCw,
  ChevronDown
} from 'lucide-react';
import { PollingBooth, FacilityKey, FacilityStatus } from '../types';
import { MANDATORY_FACILITIES } from '../data/initialData';

interface BoothCardProps {
  booth: PollingBooth;
  isSaving?: boolean;
  onChangeFacility: (rowIndex: number, facilityKey: FacilityKey, newStatus: FacilityStatus) => void;
  onChangeRemark: (rowIndex: number, newRemarks: string) => void;
  onSaveOrUpdate: (booth: PollingBooth) => void;
}

export const BoothCard: React.FC<BoothCardProps> = ({
  booth,
  isSaving = false,
  onChangeFacility,
  onChangeRemark,
  onSaveOrUpdate
}) => {
  const getFacilityIcon = (key: FacilityKey) => {
    switch (key) {
      case 'ramp':
        return <Accessibility className="w-4 h-4" />;
      case 'water':
        return <Droplets className="w-4 h-4" />;
      case 'electricity':
        return <Zap className="w-4 h-4" />;
      case 'furniture':
        return <Armchair className="w-4 h-4" />;
      case 'toilet':
        return <Bath className="w-4 h-4" />;
      case 'shed':
        return <Umbrella className="w-4 h-4" />;
    }
  };

  const getStatusStyles = (status: FacilityStatus) => {
    switch (status) {
      case 'उपलब्ध':
        return {
          selectClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        };
      case 'मरम्मत योग्य':
        return {
          selectClass: 'bg-amber-50 text-amber-800 border-amber-300',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        };
      case 'अनुपलब्ध':
        return {
          selectClass: 'bg-rose-50 text-rose-800 border-rose-300',
          icon: <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
        };
      default:
        return {
          selectClass: 'bg-slate-50 text-slate-600 border-slate-300',
          icon: null
        };
    }
  };

  const facilitiesList: FacilityKey[] = ['ramp', 'water', 'electricity', 'furniture', 'toilet', 'shed'];
  const availableCount = facilitiesList.filter(f => booth[f] === 'उपलब्ध').length;
  const filledCount = facilitiesList.filter(f => booth[f] !== '').length;
  const readinessPercent = Math.round((availableCount / facilitiesList.length) * 100);
  const is100Percent = availableCount === facilitiesList.length;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-slate-300">
      <div>
        {/* Card Header: विधानसभा क्षेत्र, बूथ सं०, बूथ का नाम */}
        <div className="p-4 sm:p-5 bg-slate-50/70 border-b border-slate-200">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-white tabular-nums">
                  बूथ सं० {booth.boothNo}
                </span>
                <span className="font-semibold text-slate-700">
                  विधानसभा क्षेत्र: <strong className="text-slate-900">{booth.constituency}</strong>
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 leading-snug flex items-start gap-2">
                <Building2 className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                <span>{booth.boothName}</span>
              </h3>
            </div>

            <div className="shrink-0 text-right tabular-nums">
              <div
                className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                  is100Percent
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : filledCount === 0
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {availableCount}/6 उपलब्ध ({readinessPercent}%)
              </div>
            </div>
          </div>

          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                is100Percent ? 'bg-emerald-600' : readinessPercent >= 50 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${readinessPercent}%` }}
            />
          </div>
        </div>

        {/* 6 Facility Columns */}
        <div className="p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider">
            <span>सुविधाएं (सभी 6 अनिवार्य *)</span>
            <span className="text-[11px] font-normal text-slate-500 normal-case">
              ड्रॉपडाउन से स्थिति चुनें
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {MANDATORY_FACILITIES.map(facility => {
              const currentStatus = booth[facility.key];
              const styles = getStatusStyles(currentStatus);

              return (
                <div
                  key={facility.key}
                  className="border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2 bg-white"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      {getFacilityIcon(facility.key)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {facility.hindiName}
                        <span className="text-rose-600 ml-0.5">*</span>
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{facility.englishName}</p>
                    </div>
                  </div>

                  <div className="relative shrink-0">
                    <select
                      aria-label={`${booth.boothName} - ${facility.hindiName}`}
                      value={currentStatus}
                      onChange={(e) =>
                        onChangeFacility(booth.rowIndex, facility.key, e.target.value as FacilityStatus)
                      }
                      className={`appearance-none text-xs font-semibold border rounded-md pl-2.5 pr-6 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer transition-colors ${styles.selectClass}`}
                    >
                      <option value="">-- चुनें --</option>
                      <option value="उपलब्ध">उपलब्ध</option>
                      <option value="मरम्मत योग्य">मरम्मत योग्य</option>
                      <option value="अनुपलब्ध">अनुपलब्ध</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-60" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* टिप्पणी (Remarks) - starts empty unless present in sheet */}
          <div className="space-y-1">
            <label
              htmlFor={`remark-${booth.rowIndex}`}
              className="block text-xs font-bold text-slate-700"
            >
              टिप्पणी
            </label>
            <input
              id={`remark-${booth.rowIndex}`}
              type="text"
              value={booth.remarks}
              onChange={(e) => onChangeRemark(booth.rowIndex, e.target.value)}
              placeholder="टिप्पणी दर्ज करें (यदि कोई हो)..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {/* Submit / Update Footer */}
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-end gap-3 flex-wrap">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onSaveOrUpdate(booth)}
              className={`px-4 py-2 rounded-lg text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                booth.hasExistingData
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {booth.hasExistingData ? (
                <>
                  <RefreshCw className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
                  <span>{isSaving ? 'अपडेट हो रहा है...' : 'अपडेट करें (Update)'}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'सुरक्षित हो रहा है...' : 'सबमिट करें (Submit)'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
