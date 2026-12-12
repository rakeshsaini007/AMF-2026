import { AppsScriptResponse, FacilityKey, FacilityStatus, PollingBooth } from '../types';
import { INITIAL_BOOTHS, INITIAL_CONSTITUENCIES } from '../data/initialData';

const normalizeStatus = (val: unknown): FacilityStatus => {
  if (val === undefined || val === null) return '';
  if (val === true || val === 1 || val === '1') return 'उपलब्ध';
  const rawStr = String(val).trim();
  if (!rawStr) return '';
  const str = rawStr.toLowerCase();
  if (['उपलब्ध', 'हाँ', 'हा', 'yes', 'y', 'ok', 'true', 'सत्य', 'पूर्ण', '✓', '✔'].includes(str)) {
    return 'उपलब्ध';
  }
  if (['मरम्मत योग्य', 'कार्य प्रगति पर', 'repair', 'partial', 'आंशिक'].includes(str)) {
    return 'मरम्मत योग्य';
  }
  if (['अनुपलब्ध', 'नहीं', 'no', 'n', 'false', 'शून्य', '✗', '✘', '-'].includes(str)) {
    return 'अनुपलब्ध';
  }
  return '';
};

const FACILITY_KEYS: FacilityKey[] = ['ramp', 'water', 'electricity', 'furniture', 'toilet', 'shed'];

/**
 * Fetch live data from Google Apps Script Web App
 */
export async function fetchBoothsFromAppsScript(
  scriptUrl: string,
  constituency?: string
): Promise<{
  booths: PollingBooth[];
  constituencies: string[];
  sheetTitle?: string;
  lastUpdated: string;
  isLive: boolean;
  error?: string;
}> {
  if (!scriptUrl || scriptUrl.trim() === '') {
    const allConstituencies = Array.from(
      new Set([...INITIAL_CONSTITUENCIES, ...INITIAL_BOOTHS.map(b => b.constituency.trim())])
    ).sort((a, b) => a.localeCompare(b, 'hi'));

    return {
      booths:
        constituency && constituency !== 'all'
          ? INITIAL_BOOTHS.filter(b => b.constituency === constituency)
          : INITIAL_BOOTHS,
      constituencies: allConstituencies,
      sheetTitle: 'स्थानीय डेटा (Offline Snapshot)',
      lastUpdated: new Date().toLocaleTimeString('hi-IN'),
      isLive: false
    };
  }

  try {
    const urlObj = new URL(scriptUrl);
    urlObj.searchParams.set('action', 'getData');
    urlObj.searchParams.set('_t', Date.now().toString());
    if (constituency && constituency !== 'all') {
      urlObj.searchParams.set('constituency', constituency);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(urlObj.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }

    const json: AppsScriptResponse = await response.json();

    if (json.status !== 'success') {
      throw new Error(json.message || 'Google Apps Script returned an error.');
    }

    const rawData = Array.isArray(json.data) ? json.data : [];

    const booths: PollingBooth[] = rawData.map((row: any, idx: number) => {
      const rawArr: unknown[] | null = Array.isArray(row.raw) ? row.raw : null;

      // Exact column mapping from Sheet:
      // [0] विधानसभा क्षेत्र | [1] बूथ सं० | [2] बूथ का नाम | [3..8] 6 facilities | [9] टिप्पणी
      const constituencyName = String(
        row.constituency ||
          row['विधानसभा क्षेत्र'] ||
          (rawArr && rawArr[0] ? rawArr[0] : '') ||
          (row.village && row.village !== 'अज्ञात गांव' ? row.village : '35-चमरौवा')
      ).trim();

      const boothNo = String(
        row.boothNo ?? row['बूथ सं०'] ?? (rawArr && rawArr[1] !== undefined ? rawArr[1] : idx + 1)
      ).trim();

      const boothName = String(
        row.boothName ||
          row['बूथ का नाम'] ||
          (rawArr && rawArr[2] ? rawArr[2] : '') ||
          `बूथ सं० ${boothNo}`
      ).trim();

      // Prefer exact raw spreadsheet cells if provided so empty cells stay "" instead of false "अनुपलब्ध"
      const ramp = rawArr && rawArr.length >= 4 ? normalizeStatus(rawArr[3]) : normalizeStatus(row.ramp ?? row['रैम्प']);
      const water = rawArr && rawArr.length >= 5 ? normalizeStatus(rawArr[4]) : normalizeStatus(row.water ?? row['पीने का पानी']);
      const electricity =
        rawArr && rawArr.length >= 6
          ? normalizeStatus(rawArr[5])
          : normalizeStatus(row.electricity ?? row['पर्याप्त विद्युत व्यवस्था']);
      const furniture =
        rawArr && rawArr.length >= 7
          ? normalizeStatus(rawArr[6])
          : normalizeStatus(row.furniture ?? row['पर्याप्त फर्नीचर']);
      const toilet = rawArr && rawArr.length >= 8 ? normalizeStatus(rawArr[7]) : normalizeStatus(row.toilet ?? row['शौचालय']);
      const shed = rawArr && rawArr.length >= 9 ? normalizeStatus(rawArr[8]) : normalizeStatus(row.shed ?? row['शेड']);

      const rawRemarks =
        row.remarks !== undefined && row.remarks !== null
          ? String(row.remarks).trim()
          : rawArr && rawArr.length >= 10 && rawArr[9] !== null && rawArr[9] !== undefined
            ? String(rawArr[9]).trim()
            : '';

      const facilities = [ramp, water, electricity, furniture, toilet, shed];
      const availableCount = facilities.filter(s => s === 'उपलब्ध').length;
      const readinessPercent = Math.round((availableCount / FACILITY_KEYS.length) * 100);
      const hasExistingData = facilities.some(s => s !== '') || rawRemarks !== '';

      return {
        rowIndex: Number(row.rowIndex) || idx + 2,
        constituency: constituencyName,
        boothNo,
        boothName,
        ramp,
        water,
        electricity,
        furniture,
        toilet,
        shed,
        remarks: rawRemarks,
        hasExistingData,
        readinessPercent,
        isFullyEquipped: availableCount === FACILITY_KEYS.length
      };
    });

    const constituencies = Array.from(
      new Set([
        ...(json.constituencies || []),
        ...booths.map(b => b.constituency.trim()).filter(Boolean)
      ])
    ).sort((a, b) => a.localeCompare(b, 'hi'));

    return {
      booths,
      constituencies,
      sheetTitle: json.sheetTitle || 'मतदेय स्थलो पर न्यूनतम सुविधाएँ (AMF)',
      lastUpdated: new Date().toLocaleTimeString('hi-IN'),
      isLive: true
    };
  } catch (err: any) {
    console.warn('Apps Script fetch failed, falling back to local snapshot:', err);

    const allConstituencies = Array.from(
      new Set([...INITIAL_CONSTITUENCIES, ...INITIAL_BOOTHS.map(b => b.constituency.trim())])
    ).sort((a, b) => a.localeCompare(b, 'hi'));

    return {
      booths:
        constituency && constituency !== 'all'
          ? INITIAL_BOOTHS.filter(b => b.constituency === constituency)
          : INITIAL_BOOTHS,
      constituencies: allConstituencies,
      sheetTitle: 'ऑफलाइन / स्थानीय कैश डेटा',
      lastUpdated: new Date().toLocaleTimeString('hi-IN'),
      isLive: false,
      error: err.message || 'गूगल ऐप्स स्क्रिप्ट से कनेक्शन में असमर्थ'
    };
  }
}

/**
 * Save or Update polling booth data directly to Google Sheet via Apps Script
 */
export async function saveOrUpdateBoothInAppsScript(
  scriptUrl: string,
  payload: {
    rowIndex: number;
    boothNo: string;
    constituency?: string;
    facilities?: Record<FacilityKey, string>;
    facilityKey?: FacilityKey;
    newStatus?: string;
    remarks?: string;
    wasExisting?: boolean;
  }
): Promise<{ success: boolean; action: 'save' | 'update'; message: string }> {
  const defaultAction: 'save' | 'update' = payload.wasExisting ? 'update' : 'save';

  if (!scriptUrl) {
    return {
      success: true,
      action: defaultAction,
      message:
        defaultAction === 'update'
          ? `बूथ सं० ${payload.boothNo} का डेटा सफलतापूर्वक अपडेट (Update) किया गया!`
          : `बूथ सं० ${payload.boothNo} का डेटा सफलतापूर्वक सुरक्षित (Save) किया गया!`
    };
  }

  const postOnce = async (bodyObj: unknown) => {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(bodyObj)
    });
    if (!response.ok) {
      throw new Error(`सर्वर त्रुटि: ${response.status}`);
    }
    return response.json();
  };

  try {
    const res = await postOnce(payload);

    // Fallback compatibility if the live Apps Script has not yet been updated to drop `signage`
    if (
      res.status !== 'success' &&
      payload.facilities &&
      typeof res.message === 'string' &&
      res.message.toLowerCase().includes('signage')
    ) {
      for (const [key, val] of Object.entries(payload.facilities)) {
        await postOnce({
          rowIndex: payload.rowIndex,
          boothNo: payload.boothNo,
          facilityKey: key,
          newStatus: val
        });
      }
      if (payload.remarks !== undefined) {
        await postOnce({
          rowIndex: payload.rowIndex,
          boothNo: payload.boothNo,
          remarks: payload.remarks
        });
      }
      return {
        success: true,
        action: defaultAction,
        message:
          defaultAction === 'update'
            ? `बूथ सं० ${payload.boothNo} का डेटा सफलतापूर्वक अपडेट (Update) किया गया!`
            : `बूथ सं० ${payload.boothNo} का डेटा सफलतापूर्वक सुरक्षित (Save) किया गया!`
      };
    }

    const action: 'save' | 'update' = res.action === 'update' || res.action === 'save' ? res.action : defaultAction;
    return {
      success: res.status === 'success',
      action,
      message:
        res.message ||
        (action === 'update'
          ? `बूथ सं० ${payload.boothNo} का डेटा सफलतापूर्वक अपडेट (Update) किया गया!`
          : `बूथ सं० ${payload.boothNo} का डेटा सफलतापूर्वक सुरक्षित (Save) किया गया!`)
    };
  } catch (err: any) {
    return {
      success: false,
      action: defaultAction,
      message: err.message || 'डेटा प्रेषित करने में विफल'
    };
  }
}
