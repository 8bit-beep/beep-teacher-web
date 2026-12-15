"use client";

import { Suspense, useCallback } from "react";
import AttendanceItem from "./AttendanceItem";
import MovedStudentItem from "./MovedStudentItem";
import { CloseIcon } from "@/shared/icons/CloseIcon";
import { useClassroomRoster } from "../hooks/useClassroomRoster";
import { Button, Checkbox } from "@beep-ds/ui";
import { useApprove } from "@/features/manage-approvals/hooks/useApprove";
import { Room } from "@/entities/rooms/types";
import { useSwipeToClose } from "@/shared/hooks/useSwipeToClose";
import { toast } from "@cher1shrxd/toast";
import { TOAST_ISSUE_DURATION } from "@/shared/constants/toast";
import Refresh from "@/features/manage-attends/ui/Refresh";
import BatchChangeBar from "./BatchChangeBar";
import MoveSnackbar from "./MoveSnackbar";
import { useBatchUpdateAttendance } from "../hooks/useBatchUpdateAttendance";

interface Props {
  room: Room;
}

const ManageAttendance = ({ room }: Props) => {
  const { attendances, rows, counts } = useClassroomRoster(room);
  const { isApproved, toggleApproval } = useApprove(
    room?.id || 0,
    counts.unchecked,
  );
  const {
    options,
    selectedIds,
    batchStatus,
    setBatchStatus,
    isPending,
    toggleSelect,
    toggleSelectAll,
    applyBatch,
  } = useBatchUpdateAttendance(room?.id || 0);
  const allSelected =
    attendances.length > 0 && selectedIds.length === attendances.length;
  const handleClose = useCallback(() => {
    if (!isApproved) {
      toast.warning(
        "승인 부탁드립니다",
        "출석 확인 후 승인해 주세요.",
        TOAST_ISSUE_DURATION,
      );
    }
  }, [isApproved]);

  const { handlers, triggerClose, animationClass } =
    useSwipeToClose(handleClose);

  return (
    <div
      className={`w-screen max-w-xl h-dvh fixed top-0 right-0 bg-static-white z-10 border-greyscale-10 xl:border-l xl:rounded-l-large flex flex-col items-start gap-4 p-4 ${animationClass}`}
      {...handlers}
    >
      <div className="w-full flex justify-between items-center">
        <button
          onClick={triggerClose}
          className="bg-static-white shadow-modal rounded-full p-4 cursor-pointer"
        >
          <CloseIcon />
        </button>
        <h1 className="text-h3">
          {room?.grade && room?.classNumber
            ? `${room.grade}-${room.classNumber} (${room?.name})`
            : room?.name}
        </h1>
      </div>
      <div className="w-full flex flex-col min-[453px]:flex-row justify-between items-end min-[453px]:items-center gap-2">
        <p className="text-blue-light text-accent">
          {`인원 ${counts.current}/${counts.total}명`}
          {" · "}
          {`외박 ${counts.sleepover}명`}
          {" · "}
          {`외출 ${counts.outing}명`}
        </p>
        <div className="flex items-center gap-2">
          <Refresh />
          <div className="flex items-center gap-2 text-green-light">
            {isApproved ? (
              <Button
                buttonSize="small"
                buttonType="danger"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleApproval();
                }}
              >
                승인취소
              </Button>
            ) : (
              <Button
                buttonSize="small"
                buttonType="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleApproval();
                }}
              >
                승인하기
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="relative w-full flex-1 min-h-0 rounded-medium shadow-modal flex flex-col overflow-hidden">
        <div className="w-full flex-1 overflow-scroll">
          {attendances.length > 0 && (
            <div className="w-full h-12 flex items-center px-4 gap-2.5 min-[453px]:gap-4 border-b border-greyscale-20 bg-static-white sticky top-0 z-[1]">
              <Checkbox
                checked={allSelected}
                onChange={() =>
                  toggleSelectAll(attendances.map((a) => a.userId))
                }
              />
              <p
                className={`text-caption1 min-[453px]:text-body ${allSelected ? "text-blue-light" : "text-greyscale-40"}`}>
                {allSelected ? "전체 해제" : "전체 선택"}
              </p>
              <div className="flex-1" />
              {selectedIds.length > 0 && (
                <p className="text-caption1 text-greyscale-40">
                  {selectedIds.length}명 선택됨
                </p>
              )}
            </div>
          )}
          <Suspense
            fallback={
              <div className="w-full h-20 flex items-center justify-center text-greyscale-40">
                로딩중...
              </div>
            }
          >
              {!!room &&
                rows.map(({ attendance, isMoved }) =>
                  isMoved ? (
                    <MovedStudentItem
                      key={attendance.userId}
                      data={attendance}
                    />
                  ) : (
                    <AttendanceItem
                      data={attendance}
                      key={attendance.userId}
                      roomId={room.id}
                      selected={selectedIds.includes(attendance.userId)}
                      onToggleSelect={() => toggleSelect(attendance.userId)}
                      openDirection="auto"
                    />
                  ),
                )}
          </Suspense>
        </div>
        <MoveSnackbar
          key={room?.id ?? 0}
          currentRoomId={room?.id ?? 0}
          hasBatchBar={selectedIds.length > 0}
        />
        {selectedIds.length > 0 && (
          <div className="relative z-10 w-full">
            <BatchChangeBar
              count={selectedIds.length}
              options={options}
              status={batchStatus}
              setStatus={setBatchStatus}
              isPending={isPending}
              onApply={applyBatch}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageAttendance;
