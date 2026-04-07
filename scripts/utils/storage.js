function isStorageAvailable(storage) {
  const testKey = "__storage_test__";

  try {
    storage.setItem(testKey, testKey);
    storage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function isSessionStorageAvailable() {
  return isStorageAvailable(window.sessionStorage);
}

export function readSessionValue(key, fallbackValue = null) {
  if (!isSessionStorageAvailable()) {
    return fallbackValue;
  }

  const storedValue = window.sessionStorage.getItem(key);

  if (storedValue === null) {
    return fallbackValue;
  }

  try {
    return JSON.parse(storedValue);
  } catch {
    return fallbackValue;
  }
}

export function writeSessionValue(key, value) {
  if (!isSessionStorageAvailable()) {
    return false;
  }

  window.sessionStorage.setItem(key, JSON.stringify(value));
  return true;
}

export function removeSessionValue(key) {
  if (!isSessionStorageAvailable()) {
    return false;
  }

  window.sessionStorage.removeItem(key);
  return true;
}
