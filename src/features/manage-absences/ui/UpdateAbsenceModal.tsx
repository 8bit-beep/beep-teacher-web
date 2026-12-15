"use client";

import { useMemo, useState } from "react";
import { Button, modal } from "@beep-ds/ui";
import { Absence, AbsenceTargetStudent } from "@/entities/absences/types";
import { useResolveAbsenceUserIds } from "../hooks/useResolveAbsenceUserIds";
import DeleteAbsencesModal from "./DeleteAbsencesModal";
import AddAbsenceReasonModal from "./AddAbsenceReasonModal";
import AbsencePeriodItem from "./AbsencePeriodItem";

interface Props {
  data: Absence[];
  student?: AbsenceTargetStudent;
}

const getAbsenceKey = (absence: Absence, index: number) =>
  absence.absenceId === null
    ? `${absence.source}-${absence.targetStudents.map((student) => student.name).join("-")}-${absence.startDate}-${index}`
    : `${absence.source}-${absence.absenceId}`;

const UpdateAbsenceModal = ({ data, student }: Props) => {
  const [absences, setAbsences] = useState<Absence[]>(data);
  const [addedUserIdsById, setAddedUserIdsById] = useState<
    Map<number, number[]>
  >(new Map());
  const sortedAbsences = useMemo(
    () =>
      [...absences].sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [absences],
  );
  const studentTargets = useMemo(() => (student ? [student] : []), [student]);
  const { resolvedUserIds: studentUserIds } =
    useResolveAbsenceUserIds(studentTargets);
  const persistedAbsences = absences.filter(
    (absence) =>
      absence.absenceId !== null && absence.source !== "ATTENDANCE",
  );

  const handleAdded = (absence: Absence, userIds: number[]) => {
    setAbsences((prev) => [...prev, absence]);

    if (absence.absenceId !== null) {
      setAddedUserIdsById((prev) =>
        new Map(prev).set(absence.absenceId!, userIds),
      );
    }
  };

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="w-full flex flex-col gap-2">
        {sortedAbsences.map((absence, index) => (
          <AbsencePeriodItem
            key={getAbsenceKey(absence, index)}
            absence={absence}
            initialUserIds={
              absence.absenceId === null
                ? undefined
                : addedUserIdsById.get(absence.absenceId)
            }
          />
        ))}
      </div>
      <Button
        buttonSize="medium"
        buttonType="text"
        onClick={() =>
          modal.open({
            title: "사유 및 기간 추가하기",
            content: (
              <AddAbsenceReasonModal
                initialSelectedStudents={studentUserIds}
                onAdded={handleAdded}
              />
            ),
          })
        }
        style={{
          width: "100%",
          border: "1px dashed var(--color-greyscale-30)",
          borderRadius: "var(--radius-medium)",
          paddingTop: "8px",
          paddingBottom: "8px",
        }}
      >
        <span className="text-title3 text-blue-light">+</span>
      </Button>
      <div className="w-full flex items-center gap-2">
        <Button
          buttonSize="large"
          buttonType="ghost"
          onClick={() => modal.close()}
          style={{ flex: 1 }}
        >
          닫기
        </Button>
        <Button
          buttonSize="large"
          buttonType="danger"
          onClick={() =>
            modal.open({
              title: "외박 정보를 삭제하시겠습니까?",
              content: (
                <DeleteAbsencesModal
                  absenceIds={persistedAbsences.map(
                    (absence) => absence.absenceId!,
                  )}
                />
              ),
            })
          }
          disabled={persistedAbsences.length === 0}
          style={{ flex: 1 }}
        >
          삭제
        </Button>
      </div>
    </div>
  );
};

export default UpdateAbsenceModal;
