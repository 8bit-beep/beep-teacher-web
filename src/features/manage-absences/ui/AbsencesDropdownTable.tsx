"use client";

import { Absence, AbsenceTargetStudent } from "@/entities/absences/types";
import ChevronIcon from "@/shared/icons/ChevronIcon";
import { studentCode } from "@/shared/utils/student-code";
import DropdownTable from "@/widgets/dropdown-table/ui/DropdownTable";
import { useMemo } from "react";
import AbsenceItem from "./AbsenceItem";
import { useGetAbsenceReason } from "../hooks/useGetAbsenceReason";

interface Props {
  data: Absence[] | { content?: Absence[] } | null | undefined;
  allData?: Absence[] | { content?: Absence[] } | null | undefined;
}

interface AbsenceRow {
  rowKey: string;
  absences: Absence[];
  visibleAbsences: Absence[];
  attendTypeName: string;
  studentNum: string;
  studentName: string;
  student: AbsenceTargetStudent;
}

interface AbsenceGroup {
  label: string;
  items: AbsenceRow[];
}

const GROUP_ORDER = ["외출", "외박"];

const toAbsenceArray = (
  value: Props["data"],
): Absence[] => {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && Array.isArray(value.content)) {
    return value.content;
  }

  return [];
};

const AbsencesDropdownTable = ({ data, allData = data }: Props) => {
  const { nameById } = useGetAbsenceReason();
  const safeData = toAbsenceArray(data);
  const safeAllData = toAbsenceArray(allData);

  const groups = useMemo<AbsenceGroup[]>(() => {
    const grouped = new Map<string, AbsenceRow[]>();
    const absencesByStudentType = new Map<string, Map<string, Absence>>();
    const visibleAbsencesByStudentType = new Map<
      string,
      Map<string, Absence>
    >();

    const getTypeName = (absence: Absence) =>
      nameById.get(absence.typeId) ?? "기타";

    const getStudentTypeKey = (typeName: string, studentId: number) =>
      `${typeName}-${studentId}`;

    const getAbsenceKey = (absence: Absence) =>
      `${absence.source}-${absence.absenceId ?? `${absence.startDate}-${absence.endDate}`}`;

    const collect = (
      source: Absence[],
      target: Map<string, Map<string, Absence>>,
    ) => {
      source.forEach((absence) => {
        const typeName = getTypeName(absence);

        absence.targetStudents.forEach((student) => {
          const studentId = student.info?.id;

          if (!studentId) {
            return;
          }

          const key = getStudentTypeKey(typeName, studentId);
          const current = target.get(key) ?? new Map();

          current.set(getAbsenceKey(absence), absence);
          target.set(key, current);
        });
      });
    };

    collect([...safeAllData, ...safeData], absencesByStudentType);
    collect(safeData, visibleAbsencesByStudentType);

    safeData.forEach((absence) => {
      const attendTypeName = getTypeName(absence);
      const current = grouped.get(attendTypeName) ?? [];

      absence.targetStudents.forEach((student) => {
        const studentId = student.info?.id;

        if (!student.info || !studentId) {
          return;
        }

        const rowKey = getStudentTypeKey(attendTypeName, studentId);

        if (current.some((row) => row.rowKey === rowKey)) {
          return;
        }

        current.push({
          rowKey,
          absences: Array.from(
            absencesByStudentType.get(rowKey)?.values() ?? [],
          ),
          visibleAbsences: Array.from(
            visibleAbsencesByStudentType.get(rowKey)?.values() ?? [],
          ),
          attendTypeName,
          studentNum: studentCode(
            student.info.grade,
            student.info.classNumber,
            student.info.num,
          ),
          studentName: student.name,
          student,
        });
      });

      if (current.length > 0) {
        grouped.set(attendTypeName, current);
      }
    });

    // 최신순: 가장 늦은 시작일이 뒤일수록(진행 예정일수록) 먼저 표시
    const getLatestStartDate = (row: AbsenceRow) =>
      row.visibleAbsences.reduce(
        (latest, absence) =>
          absence.startDate > latest ? absence.startDate : latest,
        "",
      );

    return Array.from(grouped.entries())
      .map(([label, items]) => ({
        label,
        items: [...items].sort((a, b) =>
          getLatestStartDate(b).localeCompare(getLatestStartDate(a)),
        ),
      }))
      .sort((a, b) => {
        const aIndex = GROUP_ORDER.indexOf(a.label);
        const bIndex = GROUP_ORDER.indexOf(b.label);

        if (aIndex === -1 && bIndex === -1) {
          return 0;
        }

        if (aIndex === -1) {
          return 1;
        }

        if (bIndex === -1) {
          return -1;
        }

        return aIndex - bIndex;
      });
  }, [nameById, safeAllData, safeData]);

  return (
    <DropdownTable
      data={groups}
      className="w-full"
      defaultOpen
      getKey={(group) => group.label}
      emptyContent={
        <div className="w-full flex items-center justify-center py-20 text-greyscale-50">
          외박 정보가 없습니다.
        </div>
      }
      renderTrigger={(group, _index, { isOpen, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="w-full h-13.5 px-2 flex items-center justify-between border-b border-greyscale-20 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <p className="text-accent text-static-black">{group.label}</p>
            <p className="text-accent text-static-black">·</p>
            <p className="text-accent text-blue-light">
              {group.items.length}명
            </p>
          </div>
          <ChevronIcon
            size={16}
            className="text-static-black"
            rotate={isOpen ? 0 : -180}
          />
        </button>
      )}
      renderContent={(group) => (
        <div className="w-full">
          {group.items.map((row, index) => (
            <div
              key={row.rowKey}
              className={index % 2 === 0 ? "bg-[#EFF8FF]" : "bg-white"}
            >
              <AbsenceItem
                data={row.absences}
                previewData={row.visibleAbsences}
                studentNum={row.studentNum}
                studentName={row.studentName}
                student={row.student}
              />
            </div>
          ))}
        </div>
      )}
    />
  );
};

export default AbsencesDropdownTable;
