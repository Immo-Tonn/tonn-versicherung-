// Mögliche Dauer eines von Hand eingetragenen Termins: alle 15 Minuten von 15 Minuten bis 4 Stunden.
export const MANUAL_MINUTES = Array.from({ length: 16 }, (_, i) => (i + 1) * 15);
export const DEFAULT_MANUAL_MINUTES = 30;
