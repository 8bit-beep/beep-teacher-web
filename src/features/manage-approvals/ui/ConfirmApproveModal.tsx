"use client";

import { Button, modal } from "@beep-ds/ui";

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
        <Button
          buttonType="text"
          buttonSize="medium"
          onClick={modal.close}
          style={{
            flex: 1,
            backgroundColor: "var(--color-greyscale-10)",
            color: "var(--color-greyscale-60)",
          }}>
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
