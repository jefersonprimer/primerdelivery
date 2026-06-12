interface OpeningHour {
  open: string;
  close: string;
  closed: boolean;
}

interface OpeningHours {
  [key: string]: OpeningHour;
}

const DAYS_MAP: { [key: number]: string } = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
};

export function isRestaurantOpen(openingHours: any, isManualClosed: boolean): boolean {
  if (isManualClosed) return false;
  if (!openingHours) return true; // Default to open if no hours set

  const now = new Date();
  const dayKey = DAYS_MAP[now.getDay()];
  const daySchedule = (openingHours as OpeningHours)[dayKey];

  if (!daySchedule || daySchedule.closed) return false;

  const [openH, openM] = daySchedule.open.split(":").map(Number);
  const [closeH, closeM] = daySchedule.close.split(":").map(Number);

  const currentTime = now.getHours() * 60 + now.getMinutes();
  const openTime = openH * 60 + openM;
  const closeTime = closeH * 60 + closeM;

  // Handle cases where closing time is after midnight (e.g., 18:00 to 02:00)
  if (closeTime < openTime) {
    return currentTime >= openTime || currentTime < closeTime;
  }

  return currentTime >= openTime && currentTime < closeTime;
}

export function getStatusColor(isOpen: boolean) {
  return isOpen ? "bg-green-500" : "bg-red-500";
}

export function getStatusText(isOpen: boolean) {
  return isOpen ? "Aberto agora" : "Fechado";
}
