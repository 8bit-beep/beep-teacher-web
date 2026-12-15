"use client";

import { modal } from "@beep-ds/ui";

interface Props {
  uncheckedCount: number;
  onConfirm: () => void;
}

const ConfirmApproveModal = ({ uncheckedCount, onConfirm }: Props) => {
  const confirm = () => {
    modal.close();
    onConfirm();
  };

  return (
    <div className="w-60 flex flex-col gap-4">
      <p className="text-accent text-static-black">
        미출석 학생이 {uncheckedCount}명 있어요.
        <br />
        그래도 승인할까요?
      </p>
      <p className="text-caption2 text-greyscale-50">
        미출석 시 추후 문제가 발생할 수 있어요.
      </p>
      <div className="w-full flex items-center gap-2">
        <button
          type="button"
          onClick={modal.close}
          className="flex-1 h-[41px] rounded-small bg-greyscale-10 text-body text-greyscale-60 whitespace-nowrap cursor-pointer hover:bg-greyscale-20">
          취소
        </button>
        <button
          type="button"
          onClick={confirm}
          className="flex-1 h-[41px] rounded-small bg-red-light text-body text-greyscale-10 whitespace-nowrap cursor-pointer hover:bg-red-dark">
          승인하기
        </button>
      </div>
    </div>
  );
};

export default ConfirmApproveModal;
