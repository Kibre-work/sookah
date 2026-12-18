// Admin is English only.
export const STATUS_LABELS = {
  NEW: "New",
  IN_PROGRESS: "In progress",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const KIND_LABELS = {
  ORDER: "Package request",
  INQUIRY: "Question",
};

export function formatDate(date) {
  return new Date(date).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dubai",
  });
}