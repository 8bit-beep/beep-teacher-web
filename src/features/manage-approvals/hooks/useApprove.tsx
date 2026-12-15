"use client";

import { modal } from "@beep-ds/ui";
import { useApproveRoom, useCancelApproval } from "@/entities/approvals/mutations";
import { useGetCurrentApprovalByRoomId } from "@/entities/approvals/queries"
import ConfirmApproveModal from "../ui/ConfirmApproveModal";

export const useApprove = (roomId: number, uncheckedCount = 0) => {
  const { data } = useGetCurrentApprovalByRoomId(roomId);
  const { mutateAsync: approveRoom } = useApproveRoom(roomId);
  const { mutateAsync: cancelApproval } = useCancelApproval(roomId);

  const toggleApproval = async () => {
    if (data.approved) {
      await cancelApproval();
      return;
    }

    if (uncheckedCount > 0) {
      modal.open({
        hideClose: true,
        content: (
          <ConfirmApproveModal
            uncheckedCount={uncheckedCount}
            onConfirm={approveRoom}
          />
        ),
      });
      return;
    }

    await approveRoom();
  };

  return {
    isApproved: data.approved,
    toggleApproval,
    teacher: data.approvedTeacherName,
    approvedAt: data.approvedAt,
  }
}
