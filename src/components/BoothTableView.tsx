import React from 'react';
import { Save, RefreshCw } from 'lucide-react';
import { FacilityKey, FacilityStatus, PollingBooth } from '../types';
import { MANDATORY_FACILITIES } from '../data/initialData';

interface BoothTableViewProps {
  booths: PollingBooth[];
  dirtyRows: Record<number, boolean>;
  savingRows: Record<number, boolean>;
  onChangeFacility: (rowIndex: number, facilityKey: FacilityKey, newStatus: FacilityStatus) => void;
  onChangeRemark: (rowIndex: number, newRemarks: string) => void;
  onSaveOrUpdate: (booth: PollingBooth) => void;
}

export const BoothTableView: React.FC<BoothTableViewProps> = ({
  booths,
  dirtyRows,
  savingRows,
  onChangeFacility,
  onChangeRemark,
  onSaveOrUpdate
}) => {
  const getSelectClass = (status: FacilityStatus) => {
    switch (status) {
      case 'उपलब्ध':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'मरम्मत योग्य':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'अनुपलब्ध':
        return 'bg-rose-50 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-300';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-slate-900 font-bold">
              <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap">विधानसभा क्षेत्र</th>
              <th className="py-2.5 px-3 border-r border-slate-200 whitespace-nowrap text-right">बूथ सं०</th>
              <th className="py-2.5 px-3 border-r border-slate-200 min-w-[240px]">बूथ का नाम</th>
              {MANDATORY_FACILITIES.map(f => (
                <th key={f.key} className="py-2.5 px-2.5 border-r border-slate-200 whitespace-nowrap">
                  {f.hindiName}
                  <span className="text-rose-600 ml-0.5">*</span>
                </th>
              ))}
              <th className="py-2.5 px-3 border-r border-slate-200 min-w-[160px]">टिप्पणी</th>
              <th className="py-2.5 px-3 whitespace-nowrap text-center">कार्रवाई</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {booths.map(booth => {
              const isDirty = Boolean(dirtyRows[booth.rowIndex]);
              const isSaving = Boolean(savingRows[booth.rowIndex]);

              return (
                <tr key={booth.rowIndex} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2 px-3 border-r border-slate-200 whitespace-nowrap font-medium text-slate-800">
                    {booth.constituency}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 whitespace-nowrap text-right font-mono font-bold text-slate-900 tabular-nums">
                    {booth.boothNo}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 font-medium text-slate-900">
                    {booth.boothName}
                  </td>
                  {MANDATORY_FACILITIES.map(f => (
                    <td key={f.key} className="py-1.5 px-2 border-r border-slate-200 whitespace-nowrap">
                      <select
                        aria-label={`${booth.boothName} - ${f.hindiName}`}
                        value={booth[f.key]}
                        onChange={(e) =>
                          onChangeFacility(booth.rowIndex, f.key, e.target.value as FacilityStatus)
                        }
                        className={`w-full min-w-[108px] border rounded px-2 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer ${getSelectClass(
                          booth[f.key]
                        )}`}
                      >
                        <option value="">-- चुनें --</option>
                        <option value="उपलब्ध">उपलब्ध</option>
                        <option value="मरम्मत योग्य">मरम्मत योग्य</option>
                        <option value="अनुपलब्ध">अनुपलब्ध</option>
                      </select>
                    </td>
                  ))}
                  <td className="py-1.5 px-2 border-r border-slate-200">
                    <input
                      type="text"
                      value={booth.remarks}
                      onChange={(e) => onChangeRemark(booth.rowIndex, e.target.value)}
                      placeholder="टिप्पणी..."
                      className="w-full px-2 py-1 bg-slate-50 border border-slate-300 rounded text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </td>
                  <td className="py-1.5 px-2.5 whitespace-nowrap text-center">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => onSaveOrUpdate(booth)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-60 transition-colors ${
                        booth.hasExistingData
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-amber-600 hover:bg-amber-700'
                      } ${isDirty ? 'ring-2 ring-amber-300' : ''}`}
                    >
                      {booth.hasExistingData ? (
                        <>
                          <RefreshCw className={`w-3 h-3 ${isSaving ? 'animate-spin' : ''}`} />
                          <span>अपडेट</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3 h-3" />
                          <span>सबमिट</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
