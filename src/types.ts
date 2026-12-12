export type FacilityStatus = "उपलब्ध" | "अनुपलब्ध" | "मरम्मत योग्य" | "";

export type FacilityKey =
  | "ramp"
  | "water"
  | "electricity"
  | "furniture"
  | "toilet"
  | "shed";

export interface FacilityDefinition {
  key: FacilityKey;
  hindiName: string;
  englishName: string;
  shortName: string;
  description: string;
}

export interface PollingBooth {
  rowIndex: number;
  constituency: string; // विधानसभा क्षेत्र (e.g., "35-चमरौवा", "34-स्वार")
  boothNo: string; // बूथ सं०
  boothName: string; // बूथ का नाम
  // 6 Columns from Sheet:
  ramp: FacilityStatus; // रैम्प
  water: FacilityStatus; // पीने का पानी
  electricity: FacilityStatus; // पर्याप्त विद्युत व्यवस्था
  furniture: FacilityStatus; // पर्याप्त फर्नीचर
  toilet: FacilityStatus; // शौचालय
  shed: FacilityStatus; // शेड
  remarks: string; // टिप्पणी
  hasExistingData: boolean; // True if any facility/remark already exists in sheet
  readinessPercent?: number;
  isFullyEquipped?: boolean;
}

export interface AppsScriptResponse {
  status: "success" | "error";
  message?: string;
  sheetTitle?: string;
  lastUpdated?: string;
  constituencies?: string[];
  villages?: string[];
  summary?: unknown;
  data?: unknown[];
}
