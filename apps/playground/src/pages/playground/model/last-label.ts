import { sanitizeLabel, type LabelSettings } from './label-settings';

const SAVE_LAST_LABEL_KEY = 'zpl-kit.save-last-label';
const LAST_LABEL_KEY = 'zpl-kit.last-label';

export function loadSaveLastLabel(): boolean {
  try {
    return localStorage.getItem(SAVE_LAST_LABEL_KEY) === 'true';
  } catch {
    return false;
  }
}

export function storeSaveLastLabel(saveLastLabel: boolean) {
  try {
    localStorage.setItem(SAVE_LAST_LABEL_KEY, String(saveLastLabel));
    if (!saveLastLabel) localStorage.removeItem(LAST_LABEL_KEY);
  } catch {
    // 저장소를 사용할 수 없는 브라우저에서는 마지막 라벨 저장 없이 동작한다
  }
}

export function loadLastLabel(): Partial<LabelSettings> {
  try {
    return sanitizeLabel(JSON.parse(localStorage.getItem(LAST_LABEL_KEY) ?? '{}'));
  } catch {
    return {};
  }
}

export function storeLastLabel(label: LabelSettings) {
  try {
    localStorage.setItem(LAST_LABEL_KEY, JSON.stringify(label));
  } catch {
    // 저장 공간이 부족하면 마지막 라벨을 저장하지 않는다
  }
}
