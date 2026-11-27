export const lookInSession = (key: string): any => {
  return localStorage.getItem(key);
}

export const storeInSession = (item: any, key: string): void => {
  localStorage.setItem(key, item);
}

export const clearSession = (): void => {
  localStorage.clear();
}

export const removeFromSession = (key: string): void => {
  localStorage.removeItem(key);
}
