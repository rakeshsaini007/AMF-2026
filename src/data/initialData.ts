import { FacilityDefinition, FacilityKey, PollingBooth } from '../types';

export const MANDATORY_FACILITIES: FacilityDefinition[] = [
  {
    key: 'ramp',
    hindiName: 'रैम्प',
    shortName: 'रैम्प',
    englishName: 'Ramp',
    description: 'दिव्यांग व वृद्ध मतदाताओं के सुगम प्रवेश हेतु रैम्प'
  },
  {
    key: 'water',
    hindiName: 'पीने का पानी',
    shortName: 'पीने का पानी',
    englishName: 'Drinking Water',
    description: 'मतदाताओं व मतदान कर्मियों हेतु स्वच्छ पेयजल व्यवस्था'
  },
  {
    key: 'electricity',
    hindiName: 'पर्याप्त विद्युत व्यवस्था',
    shortName: 'विद्युत व्यवस्था',
    englishName: 'Electricity',
    description: 'कक्षों में प्रकाश, पंखे व पर्याप्त विद्युत आपूर्ति'
  },
  {
    key: 'furniture',
    hindiName: 'पर्याप्त फर्नीचर',
    shortName: 'फर्नीचर',
    englishName: 'Furniture',
    description: 'मतदान कर्मियों एवं पीठासीन अधिकारी हेतु मेज व कुर्सियां'
  },
  {
    key: 'toilet',
    hindiName: 'शौचालय',
    shortName: 'शौचालय',
    englishName: 'Toilet',
    description: 'महिला एवं पुरुष मतदाताओं व कर्मियों हेतु शौचालय'
  },
  {
    key: 'shed',
    hindiName: 'शेड',
    shortName: 'शेड',
    englishName: 'Shed',
    description: 'कतारबद्ध मतदाताओं के लिए छाया व प्रतीक्षा शेड'
  }
];

export const INITIAL_CONSTITUENCIES: string[] = [
  '34-स्वार',
  '35-चमरौवा'
];

export const INITIAL_BOOTHS: PollingBooth[] = [
  {
    rowIndex: 2,
    constituency: '35-चमरौवा',
    boothNo: '1',
    boothName: 'प्राथमिक विद्यालय मीरापुर मीरगंज, कक्ष सं0-1',
    ramp: 'उपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  },
  {
    rowIndex: 3,
    constituency: '35-चमरौवा',
    boothNo: '2',
    boothName: 'प्राथमिक विद्यालय मीरापुर मीरगंज, कक्ष सं0-2',
    ramp: 'उपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  },
  {
    rowIndex: 4,
    constituency: '35-चमरौवा',
    boothNo: '3',
    boothName: 'प्राथमिक विद्यालय मीरापुर मीरगंज, कक्ष सं0-3',
    ramp: 'उपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  },
  {
    rowIndex: 5,
    constituency: '35-चमरौवा',
    boothNo: '4',
    boothName: 'संविलियन विद्यालय इमरताराय कक्ष सं0-1',
    ramp: 'उपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  },
  {
    rowIndex: 6,
    constituency: '35-चमरौवा',
    boothNo: '5',
    boothName: 'संविलियन विद्यालय भूकापुर',
    ramp: 'अनुपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  },
  {
    rowIndex: 7,
    constituency: '35-चमरौवा',
    boothNo: '6',
    boothName: 'संविलियन विद्यालय मिलक ताज कक्ष सं0-1',
    ramp: 'उपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  },
  {
    rowIndex: 8,
    constituency: '35-चमरौवा',
    boothNo: '7',
    boothName: 'संविलियन विद्यालय मिलक ताज खाँ कक्ष सं0-2',
    ramp: 'उपलब्ध',
    water: 'उपलब्ध',
    electricity: 'उपलब्ध',
    furniture: 'उपलब्ध',
    toilet: 'उपलब्ध',
    shed: 'उपलब्ध',
    remarks: '',
    hasExistingData: true
  }
];

export function calculateReadiness(booth: PollingBooth): { count: number; total: number; percent: number } {
  const facilities: FacilityKey[] = ['ramp', 'water', 'electricity', 'furniture', 'toilet', 'shed'];
  const count = facilities.filter(key => booth[key] === 'उपलब्ध').length;
  const percent = Math.round((count / facilities.length) * 100);
  return { count, total: facilities.length, percent };
}
