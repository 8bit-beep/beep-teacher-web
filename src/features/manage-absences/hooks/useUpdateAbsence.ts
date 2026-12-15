import { DropdownItem } from "@beep-ds/ui";
import { useMemo, useState } from "react";
import { Absence } from "@/entities/absences/types";
import { useUpdateAbsenceMutation } from "@/entities/absences/mutations";
import { toast } from "@cher1shrxd/toast";
import { parseDate } from "@/shared/utils/pare-date";
import { TOAST_ISSUE_DURATION } from "@/shared/constants/toast";
import { useGetAbsenceReason } from "./useGetAbsenceReason";
import { useResolveAbsenceUserIds } from "./useResolveAbsenceUserIds";
import { useAbsenceConflictStatus } from "./useAbsenceConflictStatus";
import { useSelectStudents } from "@/entities/students/hooks/useSelectStudents";

export const useUpdateAbsence = (data: Absence, userIds?: number[]) => {
  if (data.absenceId === null) {
    throw new Error("absenceId is required to update an absence.");
  }

  const { options } = useGetAbsenceReason();
  const initType =
    options.find((option) => option.value === `${data.typeId}`) || null;
  const [selectedType, setSelectedType] = useState<DropdownItem | null>(
    initType,
  );
  const [startAt, setStartAt] = useState<Date>(new Date(data.startDate));
  const [endAt, setEndAt] = useState<Date>(new Date(data.endDate));

  const { resolvedUserIds, isResolving: isResolvingUserIds } =
    useResolveAbsenceUserIds(data.targetStudents);
  const { selectedStudents, setSelectedStudents } = useSelectStudents(
    userIds ?? resolvedUserIds,
  );
  const isResolving = userIds === undefined && isResolvingUserIds;
  const ranges = useMemo(
    () => [{ startDate: parseDate(startAt), endDate: parseDate(endAt) }],
    [startAt, endAt],
  );
  const ownAbsenceIds = useMemo(() => [data.absenceId!], [data.absenceId]);
  const getLockedStatusName = useAbsenceConflictStatus(ranges, {
    ownAbsenceIds,
  });
  const [reason, setReason] = useState(data.reason);

  const handleStartAtChange = (date: Date) => {
    setStartAt(date);

    if (date > endAt) {
      setEndAt(date);
    }
  };

  const handleEndAtChange = (date: Date) => {
    if (date < startAt) {
      setEndAt(startAt);
      return;
    }

    setEndAt(date);
  };

  const { mutateAsync, isPending } = useUpdateAbsenceMutation(data.absenceId);

  const submit = async () => {
    if (!selectedType) {
      toast.warning(
        "조건 미충족",
        "외박 사유를 선택해주세요.",
        TOAST_ISSUE_DURATION,
      );
      return;
    }
    if (selectedStudents.length === 0) {
      toast.warning(
        "조건 미충족",
        "외박 학생을 선택해주세요.",
        TOAST_ISSUE_DURATION,
      );
      return;
    }
    if (!reason.trim()) {
      toast.warning(
        "조건 미충족",
        "상세 외박 사유를 작성해주세요.",
        TOAST_ISSUE_DURATION,
      );
      return;
    }
    await mutateAsync({
      userIds: selectedStudents,
      startDate: parseDate(startAt),
      endDate: parseDate(endAt),
      reason,
      typeId: Number(selectedType.value),
      checkpoints: [],
    });
  };

  const disabled =
    selectedStudents.length === 0 ||
    !selectedType ||
    !reason.trim() ||
    isResolving ||
    isPending;

  return {
    setSelectedType,
    selectedType,
    startAt,
    setStartAt: handleStartAtChange,
    endAt,
    setEndAt: handleEndAtChange,
    options,
    reason,
    setReason,
    selectedStudents,
    setSelectedStudents,
    getLockedStatusName,
    submit,
    disabled,
  };
};
