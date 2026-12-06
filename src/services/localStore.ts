export const STORAGE_PREFIX = 'lifeos_v1_';

export const STORAGE_KEYS = {
  DOCUMENTS: `${STORAGE_PREFIX}documents`,
  CAREPLAN_TASKS: `${STORAGE_PREFIX}careplan_tasks`,
  CAREGIVER_LOGS: `${STORAGE_PREFIX}caregiver_logs`,
  SYMPTOMS: `${STORAGE_PREFIX}symptoms`,
  DOCTOR_QUESTIONS: `${STORAGE_PREFIX}doctor_questions`,
  CLINICS: `${STORAGE_PREFIX}clinics`,
  HEALTH_VISITS: `${STORAGE_PREFIX}health_visits`,
  STUDY_NOTE_FILES: `${STORAGE_PREFIX}study_note_files`,
  SCHOLARSHIPS: `${STORAGE_PREFIX}scholarships`,
  SCHOLARSHIP_PROFILE: `${STORAGE_PREFIX}scholarship_profile`,
  PORTFOLIO_PROJECTS: `${STORAGE_PREFIX}portfolio_projects`,
  STUDY_PEERS: `${STORAGE_PREFIX}study_peers`,
  CAMPUS_LOCATIONS: `${STORAGE_PREFIX}campus_locations`,
  RENT_DOCUMENTS: `${STORAGE_PREFIX}rent_documents`,
  TOOL_LIBRARY: `${STORAGE_PREFIX}tool_library`,
  RECENT_TOOLS: `${STORAGE_PREFIX}recent_tools`,
} as const;

export class LocalStoreService {
  static load<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  static save<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent('lifeos-storage-updated', { detail: { key } }));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  static getStorageStats(): { itemCount: number; totalBytes: number } {
    let itemCount = 0;
    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          itemCount++;
          const val = localStorage.getItem(k) || '';
          totalBytes += (k.length + val.length) * 2;
        }
      }
    } catch {
      // Ignore
    }
    return { itemCount, totalBytes };
  }

  static clearAll(): void {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      window.dispatchEvent(new CustomEvent('lifeos-storage-updated', { detail: { key: 'all' } }));
    } catch {
      // Ignore
    }
  }
}
