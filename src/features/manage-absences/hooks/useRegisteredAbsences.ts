import { useMemo } from "react";
import {
  useGetAllAbsencesQuery,
  useGetTodayAbsencesQuery,
} from "@/entities/absences/queries";

// 등록된 외박 + 반별조회·출석 관리에서 변경된 오늘 외박·외출(source: ATTENDANCE).
// ATTENDANCE 항목은 전체 목록 API에 없어 오늘 목록에서 합친다.
export const useRegisteredAbsences = () => {
  const { data: absences } = useGetAllAbsencesQuery();
  const { data: todayAbsences } = useGetTodayAbsencesQuery();

  return useMemo(() => {
    if (!absences) {
      return undefined;
    }

    const attendanceAbsences = (todayAbsences ?? []).filter(
      (absence) => absence.source === "ATTENDANCE",
    );

    return [...absences, ...attendanceAbsences];
  }, [absences, todayAbsences]);
};
