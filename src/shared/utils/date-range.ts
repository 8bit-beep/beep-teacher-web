export const hasOverlappingDateRange = (
  startDate: string,
  endDate: string,
  targetStartDate: string,
  targetEndDate: string,
) => startDate <= targetEndDate && targetStartDate <= endDate;

const KST_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const getTodayDateString = () => KST_DATE_FORMATTER.format(new Date());
