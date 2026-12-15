"use client";

import { Absence } from "@/entities/absences/types";
import {
  TOAST_DETAIL_DURATION,
  TOAST_ISSUE_DURATION,
  TOAST_SUCCESS_DURATION,
} from "@/shared/constants/toast";
import { parseDate } from "@/shared/utils/pare-date";
import { toast } from "@cher1shrxd/toast";
import { useRouter } from "@cher1shrxd/loading";
import { Button, DatePicker, Dropdown, DropdownItem, modal } from "@beep-ds/ui";
import { useMemo, useState } from "react";
import { useGetAbsenceReason } from "../hooks/useGetAbsenceReason";
import { useAbsenceConflictStatus } from "../hooks/useAbsenceConflictStatus";
import {
  summarizeRegisteredAbsences,
  useFindRegisteredAbsences,
} from "../hooks/useFindRegisteredAbsences";
import { useSelectStudents } from "@/entities/students/hooks/useSelectStudents";
import SelectStudentsModal from "@/entities/students/ui/SelectStudentsModal";
import {
  getCreateAbsenceToastState,
  useCreateAbsenceMutation,
} from "@/entities/absences/mutations";

interface Props {
  initialSelectedStudents: number[];
  onAdded: (absence: Absence, userIds: number[]) => void;
}

const AddAbsenceReasonModal = ({
  initialSelectedStudents,
  onAdded,
}: Props) => {
  const router = useRouter();
  const { options, nameById } = useGetAbsenceReason();
  const findRegisteredAbsences = useFindRegisteredAbsences();
  const { mutateAsync } = useCreateAbsenceMutation();
  const [selectedType, setSelectedType] = useState<DropdownItem | null>(null);
  const [reason, setReason] = useState("");
  const [startAt, setStartAt] = useState<Date>(new Date());
  const [endAt, setEndAt] = useState<Date>(new Date());
  const [isPending, setIsPending] = useState(false);
  const { selectedStudents, setSelectedStudents } = useSelectStudents(
    initialSelectedStudents,
  );
  const ranges = useMemo(
    () => [{ startDate: parseDate(startAt), endDate: parseDate(endAt) }],
    [startAt, endAt],
  );
  const getLockedStatusName = useAbsenceConflictStatus(ranges);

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

  const submit = async () => {
    if (!selectedType) {
      toast.warning(
        "조건 미충족",
        "외박 사유를 선택해주세요.",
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

    if (selectedStudents.length === 0) {
      toast.warning(
        "조건 미충족",
        "외박 학생을 선택해주세요.",
        TOAST_ISSUE_DURATION,
      );
      return;
    }

    const startDate = parseDate(startAt);
    const endDate = parseDate(endAt);

    setIsPending(true);

    const registeredAbsences = await findRegisteredAbsences(
      selectedStudents,
      { startDate, endDate },
    ).catch(() => []);

    if (registeredAbsences.length > 0) {
      toast.warning(
        "이미 등록된 날짜입니다",
        `${summarizeRegisteredAbsences(registeredAbsences, nameById)} 일정이 이미 등록되어 있어 추가할 수 없습니다.`,
        TOAST_DETAIL_DURATION,
      );
      setIsPending(false);
      return;
    }

    try {
      const response = await mutateAsync({
        userIds: selectedStudents,
        startDate,
        endDate,
        reason: reason.trim(),
        typeId: Number(selectedType.value),
        checkpoints: [],
      });

      const skippedUserIds = new Set(response.data.skippedUserIds);
      const appliedUserIds = selectedStudents.filter(
        (id) => !skippedUserIds.has(id),
      );
      const includesOwner =
        initialSelectedStudents.length > 0 &&
        initialSelectedStudents.every((id) => appliedUserIds.includes(id));

      if (response.data.absenceId !== null && includesOwner) {
        onAdded(
          {
            absenceId: response.data.absenceId,
            source: "ABSENCE",
            isGrouped: selectedStudents.length > 1,
            targetStudents: [],
            startDate,
            endDate,
            checkpoints: [],
            reason: reason.trim(),
            typeId: Number(selectedType.value),
          },
          appliedUserIds,
        );
      }

      const isAllSkipped =
        response.data.skippedUserIds.length >= selectedStudents.length;
      const toastState = getCreateAbsenceToastState(
        response.data.skippedUserIds,
        selectedStudents.length,
      );

      if (toastState.type === "success") {
        toast.success(
          "외박 추가 완료",
          "외박 사유가 정상적으로 추가되었습니다.",
          TOAST_SUCCESS_DURATION,
        );
      } else {
        toast.warning(
          toastState.title,
          toastState.description,
          TOAST_ISSUE_DURATION,
        );
      }

      if (response.data.absenceId === null && !isAllSkipped) {
        toast.warning(
          "목록 갱신 필요",
          "생성은 처리됐지만 목록 반영을 위해 상세 및 수정을 다시 열어주세요.",
          TOAST_ISSUE_DURATION,
        );
      }

      router.refresh();
      modal.close();
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="w-full flex flex-col gap-0.5 items-start">
        <span className="text-caption1 text-static-black">외박 사유</span>
        <Dropdown
          onSelect={setSelectedType}
          options={options}
          selected={selectedType}
          dropdownSize="large"
        />
      </div>
      <textarea
        className="w-full h-24 p-4 rounded-medium shadow-modal outline-none resize-none text-body placeholder:text-greyscale-40"
        placeholder="상세한 외박 사유를 작성해주세요. (255자 이내)"
        maxLength={255}
        value={reason}
        onChange={(e) => setReason(e.target.value.slice(0, 255))}
      />
      <div className="w-full flex flex-col gap-0.5">
        <span className="text-caption1 text-static-black">외박 기간</span>
        <div className="w-full flex items-center gap-2.5 justify-between">
          <DatePicker
            date={startAt}
            onChangeDate={handleStartAtChange}
            title="시작일 선택"
          />
          <span className="text-caption1 text-static-black">~</span>
          <DatePicker
            date={endAt}
            onChangeDate={handleEndAtChange}
            title="종료일 선택"
          />
        </div>
      </div>
      <div className="w-full flex items-center gap-4">
        <Button
          buttonSize="medium"
          buttonType="ghost"
          showIcon
          className="whitespace-nowrap"
          onClick={() =>
            modal.open({
              title: "대상 선택하기",
              content: (
                <SelectStudentsModal
                  initialSelectedStudents={selectedStudents}
                  onApply={setSelectedStudents}
                  getLockedStatusName={getLockedStatusName}
                />
              ),
            })
          }
        >
          대상 선택하기
        </Button>
        <p className="text-blue-light text-caption1">
          {selectedStudents.length}명 선택됨
        </p>
      </div>
      <div className="w-full flex items-center gap-2">
        <Button
          buttonSize="large"
          buttonType="ghost"
          onClick={() => modal.close()}
          style={{ flex: 1 }}
        >
          취소
        </Button>
        <Button
          buttonSize="large"
          buttonType="primary"
          onClick={submit}
          disabled={
            isPending ||
            !selectedType ||
            !reason.trim() ||
            selectedStudents.length === 0
          }
          style={{ flex: 1 }}
        >
          추가
        </Button>
      </div>
    </div>
  );
};

export default AddAbsenceReasonModal;
