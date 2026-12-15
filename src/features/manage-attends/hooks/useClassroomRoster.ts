import { useSuspenseQueries } from "@tanstack/react-query";
import { AttendanceApi } from "@/entities/attendances/api";
import { Attendance } from "@/entities/attendances/types";
import { Room } from "@/entities/rooms/types";
import { useGetSortModes } from "@/entities/sort-modes/queries";

const CLASSROOM_SESSION_TYPE_NAMES = ["교실자습", "방과후"];

export const useClassroomRoster = (room: Room) => {
  const modes = useGetSortModes().data.data.modes;
  const currentMode = modes.find((mode) => mode.grade === room?.grade);
  const currentTypeName =
    currentMode?.type?.name ?? currentMode?.defaultType?.name;
  const isClassroomSession =
    !!(room?.grade && room?.classNumber) &&
    !!currentTypeName &&
    CLASSROOM_SESSION_TYPE_NAMES.includes(currentTypeName);

  const [roomResult, classResult] = useSuspenseQueries({
    queries: [
      {
        queryKey: ["attendances", room?.id || 0],
        queryFn: async () =>
          await AttendanceApi.getAttendancesByRoomId(room?.id || 0),
      },
      {
        queryKey: [
          "attendances",
          "classroom-current",
          room?.grade ?? null,
          room?.classNumber ?? null,
          isClassroomSession,
        ],
        queryFn: async () =>
          isClassroomSession && room?.grade && room?.classNumber
            ? await AttendanceApi.getCurrentAttendancesByClassroom(
                room.grade,
                room.classNumber,
              )
            : { data: [] as Attendance[] },
      },
    ],
  });

  const attendances = roomResult.data.data;
  const movedStudents = classResult.data.data.filter(
    (classAttendance) =>
      !attendances.some((a) => a.userId === classAttendance.userId),
  );
  const rows = [
    ...attendances.map((attendance) => ({ attendance, isMoved: false })),
    ...movedStudents.map((attendance) => ({ attendance, isMoved: true })),
  ].sort((a, b) =>
    a.attendance.studentId.localeCompare(b.attendance.studentId),
  );

  const countByStatusName = (name: string) =>
    rows.filter(
      ({ attendance }) => attendance.statuses[0]?.status?.name === name,
    ).length;

  const excludedStatusNames = isClassroomSession
    ? ["외박", "외출", "미출석"]
    : ["외박", "외출"];

  const counts = {
    current: attendances.filter((attendance) => {
      const status = attendance.statuses[0]?.status;

      return status != null && !excludedStatusNames.includes(status.name);
    }).length,
    total: rows.length,
    sleepover: countByStatusName("외박"),
    outing: countByStatusName("외출"),
    unchecked: attendances.filter((attendance) => {
      const status = attendance.statuses[0]?.status;

      return status == null || status.name === "미출석";
    }).length,
  };

  return { attendances, rows, counts };
};
