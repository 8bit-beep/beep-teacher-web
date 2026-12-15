"use client";

import { Button, modal } from "@beep-ds/ui";
import { Absence } from "@/entities/absences/types";
import { CloseIcon } from "@/shared/icons/CloseIcon";
import { useGetAbsenceReason } from "../hooks/useGetAbsenceReason";
import UpdateAbsenceDetailModal from "./UpdateAbsenceDetailModal";
import DeleteAbsenceModal from "./DeleteAbsenceModal";

interface Props {
  absence: Absence;
  initialUserIds?: number[];
}

const AbsencePeriodItem = ({ absence, initialUserIds }: Props) => {
  const { nameById } = useGetAbsenceReason();
  const typeName = nameById.get(absence.typeId) ?? "기타";
  const isReadOnly =
    absence.absenceId === null || absence.source === "ATTENDANCE";
  const targetCount = initialUserIds?.length ?? absence.targetStudents.length;

  return (
    <div className="w-full flex items-center gap-4 rounded-medium border border-greyscale-20 px-4 py-3">
      <Button
        buttonSize="medium"
        buttonType="text"
        onClick={() =>
          modal.open({
            title: "외박 상세 수정",
            content: isReadOnly ? null : (
              <UpdateAbsenceDetailModal
                data={absence}
                userIds={initialUserIds}
              />
            ),
          })
        }
        disabled={isReadOnly}
        style={{
          flex: 1,
          justifyContent: "flex-start",
          padding: 0,
          minWidth: "auto",
          height: "auto",
        }}
      >
        <p className="flex items-center gap-4">
          <span className="text-accent text-blue-light">{typeName}</span>
          <span className="text-body text-static-black">
            {absence.startDate} ~ {absence.endDate}
          </span>
          <span className="text-caption1 text-greyscale-40 whitespace-nowrap">
            {targetCount}명
          </span>
        </p>
      </Button>
      <Button
        buttonSize="small"
        buttonType="text"
        onClick={() =>
          !isReadOnly &&
          modal.open({
            title: "외박 정보를 삭제하시겠습니까?",
            content: <DeleteAbsenceModal absenceId={absence.absenceId!} />,
          })
        }
        disabled={isReadOnly}
        style={{ padding: 0, minWidth: "auto", height: "auto" }}
      >
        <CloseIcon />
      </Button>
    </div>
  );
};

export default AbsencePeriodItem;
