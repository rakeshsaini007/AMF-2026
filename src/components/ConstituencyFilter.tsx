import React, { useMemo } from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { PollingBooth } from '../types';

export type ReadinessFilter = 'all' | 'complete' | 'incomplete';

interface ConstituencyFilterProps {
  constituencies: string[];
  selectedConstituency: string;
  onSelectConstituency: (constituency: string) => void;
  booths: PollingBooth[];
  constituencyBooths: PollingBooth[];
  selectedBoothNo: string;
  onSelectBoothNo: (boothNo: string) => void;
  statusFilter: ReadinessFilter;
  onStatusFilterChange: (f: ReadinessFilter) => void;
}

export const ConstituencyFilter: React.FC<ConstituencyFilterProps> = ({
  constituencies,
  selectedConstituency,
  onSelectConstituency,
  booths,
  constituencyBooths,
  selectedBoothNo,
  onSelectBoothNo,
  statusFilter,
  onStatusFilterChange
}) => {
  const uniqueConstituencies = useMemo(() => {
    const set = new Set<string>();
    constituencies.forEach(c => {
      const clean = c?.trim();
      if (clean) set.add(clean);
    });
    booths.forEach(b => {
      const clean = b.constituency?.trim();
      if (clean) set.add(clean);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'hi'));
  }, [constituencies, booths]);

  const constituencyCounts = useMemo(() => {
    const map: Record<string, number> = {};
    booths.forEach(b => {
      const c = b.constituency?.trim();
      if (c) {
        map[c] = (map[c] || 0) + 1;
      }
    });
    return map;
  }, [booths]);

  const sortedConstituencyBooths = useMemo(() => {
    return [...constituencyBooths].sort((a, b) =>
      a.boothNo.localeCompare(b.boothNo, undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [constituencyBooths]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <label
            htmlFor="constituency-select"
            className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider"
          >
            <MapPin className="w-4 h-4 text-amber-600" />
            <span>विधानसभा क्षेत्र चुनें (Select Assembly Constituency)</span>
          </label>
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            कुल {uniqueConstituencies.length} विधानसभा क्षेत्र · {booths.length} बूथ
          </span>
        </div>

        <div className="relative">
          <select
            id="constituency-select"
            value={selectedConstituency}
            onChange={(e) => onSelectConstituency(e.target.value)}
            className="w-full appearance-none bg-slate-50 hover:bg-slate-100/70 border border-slate-300 rounded-lg px-4 py-3 pr-10 text-base font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors cursor-pointer"
          >
            <option value="">विधानसभा क्षेत्र चुनें (Select Assembly Constituency)</option>
            {uniqueConstituencies.map((c, idx) => (
              <option key={c} value={c}>
                {idx + 1}. {c} ({constituencyCounts[c] || 0} मतदान केंद्र)
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-slate-500">
            <ChevronDown className="w-5 h-5 text-slate-600" />
          </div>
        </div>
      </div>

      {selectedConstituency && (
        <div className="pt-3 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
            {/* Booth No Dropdown */}
            <div className="relative flex-1 max-w-md">
              <select
                id="booth-no-select"
                aria-label="बूथ सं० चुनें (Select Booth No)"
                value={selectedBoothNo}
                onChange={(e) => onSelectBoothNo(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/70 border border-slate-300 rounded-lg pl-3 pr-8 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors cursor-pointer tabular-nums"
              >
                <option value="">बूथ सं० चुनें (Select Booth No.)</option>
                {sortedConstituencyBooths.map(b => (
                  <option key={b.rowIndex} value={b.boothNo}>
                    बूथ सं० {b.boothNo} - {b.boothName}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Segmented readiness filter */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onStatusFilterChange('all')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                सभी
              </button>
              <button
                type="button"
                onClick={() => onStatusFilterChange('complete')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === 'complete'
                    ? 'bg-white text-emerald-700 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                पूर्ण (6/6)
              </button>
              <button
                type="button"
                onClick={() => onStatusFilterChange('incomplete')}
                className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === 'incomplete'
                    ? 'bg-white text-amber-700 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                अपूर्ण / रिक्त
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
