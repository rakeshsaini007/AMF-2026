/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { ConstituencyFilter, ReadinessFilter } from './components/ConstituencyFilter';
import { SummaryStats } from './components/SummaryStats';
import { BoothCard } from './components/BoothCard';
import { ActionAlertModal } from './components/ActionAlertModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { GoogleSheetModal } from './components/GoogleSheetModal';
import { INITIAL_BOOTHS, INITIAL_CONSTITUENCIES, MANDATORY_FACILITIES } from './data/initialData';
import { PollingBooth, FacilityKey, FacilityStatus } from './types';
import {
  getAppsScriptUrl,
  getGoogleSheetUrl,
  setGoogleSheetUrl,
  isValidGoogleSheetUrl
} from './config';
import {
  fetchBoothsFromAppsScript,
  saveOrUpdateBoothInAppsScript
} from './services/appsScriptApi';
import { AlertTriangle, CheckCircle2, Layers } from 'lucide-react';

export default function App() {
  const [booths, setBooths] = useState<PollingBooth[]>(INITIAL_BOOTHS);
  const [constituencies, setConstituencies] = useState<string[]>(INITIAL_CONSTITUENCIES);
  const [selectedConstituency, setSelectedConstituency] = useState<string>('');
  const [selectedBoothNo, setSelectedBoothNo] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<ReadinessFilter>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [dirtyRows, setDirtyRows] = useState<Record<number, boolean>>({});
  const dirtyRowsRef = useRef<Record<number, boolean>>({});
  dirtyRowsRef.current = dirtyRows;

  const [savingRows, setSavingRows] = useState<Record<number, boolean>>({});
  const [scriptUrl] = useState<string>(getAppsScriptUrl);
  const [googleSheetUrl, setGoogleSheetUrlState] = useState<string>(getGoogleSheetUrl);
  const [sheetTitle, setSheetTitle] = useState<string>('मतदेय स्थलो पर न्यूनतम सुविधाएँ (AMF)');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState<boolean>(false);

  const [actionAlert, setActionAlert] = useState<{
    isOpen: boolean;
    type: 'save' | 'update' | 'validation';
    boothNo: string;
    message: string;
  } | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const loadData = useCallback(async () => {
    try {
      const res = await fetchBoothsFromAppsScript(scriptUrl);
      if (res.booths && res.booths.length > 0) {
        setBooths(prev => {
          const prevMap = new Map(prev.map(b => [b.rowIndex, b]));
          return res.booths.map(freshBooth => {
            if (dirtyRowsRef.current[freshBooth.rowIndex] && prevMap.has(freshBooth.rowIndex)) {
              return prevMap.get(freshBooth.rowIndex)!;
            }
            return freshBooth;
          });
        });

        const combined = new Set<string>();
        (res.constituencies || []).forEach(c => combined.add(c.trim()));
        res.booths.forEach(b => {
          if (b.constituency.trim()) combined.add(b.constituency.trim());
        });
        const sortedConstituencies = Array.from(combined).sort((a, b) => a.localeCompare(b, 'hi'));
        setConstituencies(sortedConstituencies);

        setSelectedConstituency(prev => {
          if (!prev) return '';
          if (sortedConstituencies.includes(prev)) return prev;
          return '';
        });

        if (res.sheetTitle) setSheetTitle(res.sheetTitle);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [scriptUrl]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      loadData();
    }, 30000);
    return () => clearInterval(intervalId);
  }, [loadData]);

  const handleChangeFacility = (
    rowIndex: number,
    facilityKey: FacilityKey,
    newStatus: FacilityStatus
  ) => {
    setBooths(prev =>
      prev.map(b => (b.rowIndex === rowIndex ? { ...b, [facilityKey]: newStatus } : b))
    );
    setDirtyRows(prev => ({ ...prev, [rowIndex]: true }));
  };

  const handleChangeRemark = (rowIndex: number, newRemarks: string) => {
    setBooths(prev =>
      prev.map(b => (b.rowIndex === rowIndex ? { ...b, remarks: newRemarks } : b))
    );
    setDirtyRows(prev => ({ ...prev, [rowIndex]: true }));
  };

  const handleSaveOrUpdateBooth = async (booth: PollingBooth) => {
    const missing = MANDATORY_FACILITIES.filter(
      f => !booth[f.key] || String(booth[f.key]).trim() === ''
    );

    if (missing.length > 0) {
      const missingNames = missing.map(m => m.hindiName).join(', ');
      setActionAlert({
        isOpen: true,
        type: 'validation',
        boothNo: booth.boothNo,
        message: `सभी 6 सुविधाएं अनिवार्य हैं! कृपया निम्नलिखित सुविधाएं भरें: ${missingNames}`
      });
      showToast('सभी 6 सुविधाएं अनिवार्य हैं!', 'error');
      return;
    }

    const isUpdate = Boolean(booth.hasExistingData);
    setSavingRows(prev => ({ ...prev, [booth.rowIndex]: true }));

    try {
      const res = await saveOrUpdateBoothInAppsScript(scriptUrl, {
        rowIndex: booth.rowIndex,
        boothNo: booth.boothNo,
        constituency: booth.constituency,
        facilities: {
          ramp: booth.ramp,
          water: booth.water,
          electricity: booth.electricity,
          furniture: booth.furniture,
          toilet: booth.toilet,
          shed: booth.shed
        },
        remarks: booth.remarks,
        wasExisting: isUpdate
      });

      if (!res.success) {
        showToast(res.message || 'डेटा सेव करने में त्रुटि हुई', 'error');
        return;
      }

      setBooths(prev =>
        prev.map(b =>
          b.rowIndex === booth.rowIndex ? { ...b, hasExistingData: true } : b
        )
      );
      setDirtyRows(prev => {
        const next = { ...prev };
        delete next[booth.rowIndex];
        return next;
      });

      const actionType: 'save' | 'update' = isUpdate ? 'update' : 'save';
      const alertMsg = isUpdate
        ? `बूथ सं० ${booth.boothNo} (${booth.constituency}) का डेटा सफलतापूर्वक अपडेट (Update) किया गया!`
        : `बूथ सं० ${booth.boothNo} (${booth.constituency}) का डेटा सफलतापूर्वक सुरक्षित (Save) किया गया!`;

      setActionAlert({
        isOpen: true,
        type: actionType,
        boothNo: booth.boothNo,
        message: alertMsg
      });
      showToast(alertMsg, 'success');
    } catch (err) {
      console.warn('Sync failed:', err);
      showToast('Google Sheet से सिंक करने में समस्या आई', 'error');
    } finally {
      setSavingRows(prev => {
        const next = { ...prev };
        delete next[booth.rowIndex];
        return next;
      });
    }
  };

  const normalizeText = (v?: string) => {
    if (!v) return '';
    return v
      .trim()
      .toLowerCase()
      .normalize('NFC')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/\s+/g, ' ');
  };

  const constituencyBooths = useMemo(() => {
    if (!selectedConstituency) return [];
    const target = normalizeText(selectedConstituency);
    return booths.filter(b => normalizeText(b.constituency) === target);
  }, [booths, selectedConstituency]);

  const filteredBooths = useMemo(() => {
    if (!selectedBoothNo && statusFilter === 'all') {
      return [];
    }
    return constituencyBooths.filter(b => {
      if (selectedBoothNo && b.boothNo.trim() !== selectedBoothNo.trim()) {
        return false;
      }
      if (statusFilter === 'complete') {
        return [b.ramp, b.water, b.electricity, b.furniture, b.toilet, b.shed].every(
          s => s === 'उपलब्ध'
        );
      }
      if (statusFilter === 'incomplete') {
        return [b.ramp, b.water, b.electricity, b.furniture, b.toilet, b.shed].some(
          s => s !== 'उपलब्ध'
        );
      }
      return true;
    });
  }, [constituencyBooths, selectedBoothNo, statusFilter]);

  const showBoothResults = Boolean(selectedConstituency) && (Boolean(selectedBoothNo) || statusFilter !== 'all');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold flex items-center gap-2.5 ${
              toast.type === 'success'
                ? 'bg-slate-900 text-white border-emerald-500'
                : 'bg-rose-900 text-white border-rose-500'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <Header
        sheetTitle={sheetTitle}
        isAdmin={isAdmin}
        googleSheetUrl={googleSheetUrl}
        onOpenAdminLogin={() => setIsAdminModalOpen(true)}
        onAdminLogout={() => {
          setIsAdmin(false);
          showToast('Admin सत्र लॉगआउट किया गया', 'success');
        }}
        onOpenSheetConfig={() => setIsSheetModalOpen(true)}
      />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        <ConstituencyFilter
          constituencies={constituencies}
          selectedConstituency={selectedConstituency}
          onSelectConstituency={(val) => {
            setSelectedConstituency(val);
            setSelectedBoothNo('');
            setStatusFilter('all');
          }}
          booths={booths}
          constituencyBooths={constituencyBooths}
          selectedBoothNo={selectedBoothNo}
          onSelectBoothNo={setSelectedBoothNo}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />

        {showBoothResults && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Layers className="w-5 h-5 text-amber-600 shrink-0" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                  विधानसभा क्षेत्र: <span className="text-amber-700">{selectedConstituency}</span> ·{' '}
                  <span className="text-slate-600 font-semibold text-sm">
                    {filteredBooths.length} / {constituencyBooths.length} मतदान केंद्र
                  </span>
                </h2>
              </div>

              <span className="text-xs text-slate-600">
                कॉलम: <strong>रैम्प, पीने का पानी, विद्युत व्यवस्था, फर्नीचर, शौचालय, शेड, टिप्पणी</strong>
              </span>
            </div>

            {filteredBooths.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">कोई मतदान केंद्र नहीं मिला</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  खोज या फ़िल्टर के अनुसार कोई बूथ उपलब्ध नहीं है।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBoothNo('');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  फ़िल्टर रीसेट करें
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredBooths.map(booth => (
                  <BoothCard
                    key={booth.rowIndex}
                    booth={booth}
                    isSaving={Boolean(savingRows[booth.rowIndex])}
                    onChangeFacility={handleChangeFacility}
                    onChangeRemark={handleChangeRemark}
                    onSaveOrUpdate={handleSaveOrUpdateBooth}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {isAdmin && selectedConstituency && (
          <SummaryStats
            selectedConstituency={selectedConstituency}
            filteredBooths={constituencyBooths}
            totalAllBooths={booths.length}
          />
        )}
      </main>

      <AdminAuthModal
        isOpen={isAdminModalOpen}
        scriptUrl={scriptUrl}
        onClose={() => setIsAdminModalOpen(false)}
        onAuthenticated={(returnedSheetUrl) => {
          setIsAdmin(true);
          if (returnedSheetUrl && isValidGoogleSheetUrl(returnedSheetUrl)) {
            setGoogleSheetUrl(returnedSheetUrl);
            setGoogleSheetUrlState(returnedSheetUrl);
          }
          showToast('Admin लॉगिन सफल — सारांश सांख्यिकी अनलॉक हो गई है', 'success');
        }}
      />

      <GoogleSheetModal
        isOpen={isSheetModalOpen}
        currentSheetUrl={googleSheetUrl}
        onClose={() => setIsSheetModalOpen(false)}
        onSaveSheetUrl={(url) => {
          setGoogleSheetUrl(url);
          setGoogleSheetUrlState(url);
          showToast('Google Sheet लिंक सुरक्षित किया गया', 'success');
        }}
      />

      {actionAlert && (
        <ActionAlertModal
          isOpen={actionAlert.isOpen}
          onClose={() => setActionAlert(null)}
          type={actionAlert.type}
          boothNo={actionAlert.boothNo}
          message={actionAlert.message}
        />
      )}
    </div>
  );
}
