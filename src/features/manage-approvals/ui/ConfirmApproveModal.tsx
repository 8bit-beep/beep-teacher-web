"use client";

import { Button, modal } from "@beep-ds/ui";

interface Props {
  onConfirm: () => void;
}

const ConfirmApproveModal = ({ onConfirm }: Props) => {
  const confirm = () => {
    modal.close();
    onConfirm();
  };

  return (
    <div className="w-full flex flex-col gap-5">
      <p className="text-caption1 text-greyscale-40">
        미출석 시 추후 문제가 발생할 수 있어요.
      </p>
      <div className="w-full flex items-center gap-2">
        <Button
          buttonType="text"
          buttonSize="medium"
          onClick={modal.close}
          style={{ flex: 1 }}>
          취소
        </Button>
        <Button
          buttonType="danger"
          buttonSize="medium"
          onClick={confirm}
          style={{ flex: 1 }}>
          승인하기
        </Button>
      </div>
    </div>
  );
};

export default ConfirmApproveModal;
