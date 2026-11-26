/**
 * Canonical HRMS entitlement keys shipped on LeaseV1.
 * Keep in sync with altamid-hrms/apps/api/src/entitlements.ts
 */

export type HrmsEntitlement = {
  key: string;
  label: string;
  group: string;
  description: string;
};

/** Always usable for self-service even when a pack is thin — still listed on People so Access∩entitlement works. */
export const HRMS_CORE_FEATURES: string[] = [
  'people',
  'people.edit',
  'approvals',
  'attendance',
  'exceptions',
  'news',
  'library',
  'exits',
  'reports',
  'settings',
  'settings.brand',
  'access',
];

export const HRMS_PAYROLL_FEATURES: string[] = [
  ...HRMS_CORE_FEATURES,
  'pay',
  'pay.structure',
  'pay.slip',
  'pay.form',
  'pay.tax',
  'pay.flex',
  'pay.rewards',
];

export const HRMS_ENTITLEMENTS: HrmsEntitlement[] = [
  { key: 'people', label: 'Directory', group: 'People', description: 'People list and organisation chart' },
  { key: 'people.edit', label: 'Edit people', group: 'People', description: 'Employment, role, and sign-in changes' },
  { key: 'assets', label: 'Assets desk', group: 'People', description: 'Issue and recover company assets' },
  { key: 'exits', label: 'Exits desk', group: 'People', description: 'Resignations, F&F, exit letters' },
  { key: 'performance', label: 'Performance', group: 'People', description: 'Review cycles and ratings (also Growth desk)' },
  { key: 'succession', label: 'Succession', group: 'People', description: 'Key roles and successors' },
  { key: 'approvals', label: 'Approvals', group: 'Time', description: 'Leave and attendance decisions' },
  { key: 'attendance', label: 'Holidays & leave types', group: 'Time', description: 'Company holidays and leave type admin' },
  { key: 'attendance.devices', label: 'Punch readers', group: 'Time', description: 'Connect biometric readers' },
  { key: 'attendance.live', label: 'Live punches', group: 'Time', description: 'Company live punch feed' },
  { key: 'exceptions', label: 'Exceptions', group: 'Time', description: 'Late, absent, missed punches' },
  { key: 'news', label: 'Announcements', group: 'Company', description: 'Post company news' },
  { key: 'library', label: 'Library', group: 'Company', description: 'Handbooks and letters' },
  { key: 'surveys', label: 'Surveys', group: 'Company', description: 'Create surveys and read results' },
  { key: 'pay', label: 'Payroll desk', group: 'Pay', description: 'Open payroll month runs' },
  { key: 'pay.structure', label: 'CTC', group: 'Pay', description: 'Enter CTC by hand' },
  { key: 'pay.slip', label: 'Salary slip', group: 'Pay', description: 'Build and publish slips' },
  { key: 'pay.form', label: 'Form 16', group: 'Pay', description: 'Upload Form 16 PDFs' },
  { key: 'pay.tax', label: 'Tax declarations', group: 'Pay', description: 'Declaration window and proofs' },
  { key: 'pay.flex', label: 'Choice pay', group: 'Pay', description: 'Flexible pay options' },
  { key: 'pay.rewards', label: 'Total rewards', group: 'Pay', description: 'Total rewards statements' },
  { key: 'hiring', label: 'Hiring desk', group: 'Hiring', description: 'Openings and applications' },
  { key: 'hiring.forms', label: 'Job forms', group: 'Hiring', description: 'Public application forms' },
  { key: 'reports', label: 'Reports', group: 'Company', description: 'Run and export reports' },
  { key: 'settings', label: 'Settings', group: 'Setup', description: 'Company, email, licence' },
  { key: 'settings.brand', label: 'Brand', group: 'Setup', description: 'Colours, logo, icon' },
  { key: 'access', label: 'Access', group: 'Setup', description: 'Who may manage each area' },
  { key: 'ai', label: 'AI assistant', group: 'Setup', description: 'Staff AI chat and provider setup' },
  { key: 'api', label: 'Company API', group: 'Setup', description: 'External REST API and key' },
];

export type HrmsAddonSeed = {
  code: string;
  name: string;
  summary: string;
  priceAmount: number;
  priceBasis: 'seat' | 'flat';
  features: string[];
  sort: number;
};

export const HRMS_ADDONS: HrmsAddonSeed[] = [
  { code: 'addon-hiring', name: 'Hiring', summary: 'Openings, applications, and job forms', priceAmount: 25, priceBasis: 'seat', features: ['hiring', 'hiring.forms'], sort: 0 },
  { code: 'addon-performance', name: 'Performance', summary: 'Review cycles, goals, and Growth desk', priceAmount: 29, priceBasis: 'seat', features: ['performance'], sort: 1 },
  { code: 'addon-surveys', name: 'Surveys', summary: 'Create surveys and read results', priceAmount: 15, priceBasis: 'seat', features: ['surveys'], sort: 2 },
  { code: 'addon-succession', name: 'Succession', summary: 'Key roles and successors', priceAmount: 19, priceBasis: 'seat', features: ['succession'], sort: 3 },
  { code: 'addon-assets', name: 'Assets desk', summary: 'Issue and recover company assets', priceAmount: 15, priceBasis: 'seat', features: ['assets'], sort: 4 },
  { code: 'addon-devices', name: 'Punch readers', summary: 'Biometric readers and live punches', priceAmount: 19, priceBasis: 'seat', features: ['attendance.devices', 'attendance.live'], sort: 5 },
  { code: 'addon-ai', name: 'AI assistant', summary: 'Staff AI chat with your own keys', priceAmount: 35, priceBasis: 'seat', features: ['ai'], sort: 6 },
  { code: 'addon-api', name: 'Company API', summary: 'External REST API key for partners', priceAmount: 999, priceBasis: 'flat', features: ['api'], sort: 7 },
];

export function hrmsPlanPack(planCode: string): { mode: 'all' | 'list'; features: string[]; name: string; includedSeats: number; overageAmount: number; priceAmount: number; priceBasis: 'seat' | 'flat'; priceNote: string } {
  if (planCode === 'payroll') {
    return {
      mode: 'list',
      features: [...HRMS_PAYROLL_FEATURES],
      name: 'Payroll',
      includedSeats: 50,
      overageAmount: 39,
      priceAmount: 1999,
      priceBasis: 'flat',
      priceNote: '₹1,999 includes 50 employees, then ₹39 / emp. Full India payroll',
    };
  }
  if (planCode === 'enterprise') {
    return {
      mode: 'all',
      features: HRMS_ENTITLEMENTS.map((item) => item.key),
      name: 'Business',
      includedSeats: 0,
      overageAmount: 0,
      priceAmount: 0,
      priceBasis: 'seat',
      priceNote: 'Custom. All modules, API, AI, biometric pack, dedicated support',
    };
  }
  return {
    mode: 'list',
    features: [...HRMS_CORE_FEATURES],
    name: 'People',
    includedSeats: 25,
    overageAmount: 29,
    priceAmount: 799,
    priceBasis: 'flat',
    priceNote: '₹799 includes 25 employees, then ₹29 / emp. Records, attendance, leave',
  };
}

export function mergeFeatureLists(...lists: string[][]): string[] {
  const seen = new Set<string>();
  for (const list of lists) {
    for (const key of list) {
      if (key) seen.add(key);
    }
  }
  return [...seen];
}

export function mergeLimits(...maps: Record<string, number>[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const map of maps) {
    for (const [key, value] of Object.entries(map || {})) {
      if (!Number.isFinite(value)) continue;
      if (key === 'ai_calls_day' || key.endsWith('_sum')) {
        out[key] = (out[key] || 0) + value;
      } else {
        out[key] = Math.max(out[key] || 0, value);
      }
    }
  }
  return out;
}
