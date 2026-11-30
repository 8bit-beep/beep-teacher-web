"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/shared/icons/CloseIcon";
import { useRoomStore } from "@/shared/stores/room";
import { useMoveSnackbarStore } from "../stores/move-snackbar";

const HIDE_DELAY = 5000;
const SLIDE_DURATION = 300;

interface Props {
  currentRoomId: number;
  hasBatchBar: boolean;
}

const MoveSnackbar = ({ currentRoomId, hasBatchBar }: Props) => {
  const { openCount, fromRoom, toRoom, close } = useMoveSnackbarStore();
  const { setRoom } = useRoomStore();
  const [isLeaving, setIsLeaving] = useState(false);
  const [lastOpenCount, setLastOpenCount] = useState(openCount);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isActive = !!toRoom && toRoom.id === currentRoomId;

  if (lastOpenCount !== openCount) {
    setLastOpenCount(openCount);
    setIsLeaving(false);
  }

  const hide = useCallback(() => {
    setIsLeaving(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(close, SLIDE_DURATION);
  }, [close]);

  useEffect(() => {
    if (!isActive) return;

    const autoHideTimer = setTimeout(hide, HIDE_DELAY);

    return () => clearTimeout(autoHideTimer);
  }, [openCount, isActive, hide]);

  if (!isActive) return null;

  const goBack = () => {
    if (fromRoom) setRoom(fromRoom);
    hide();
  };

  return (
    <div
      className={`absolute left-0 right-0 flex justify-center pointer-events-none ${hasBatchBar ? "bottom-20" : "bottom-4"} ${isLeaving ? "slide-out-down" : "slide-in-up"}`}
    >
      <div className="pointer-events-auto flex items-center gap-5 rounded-medium bg-[rgba(28,28,30,0.85)] px-5 py-3">
        <p className="text-body text-static-white">
          {`${toRoom.name}(으)로 이동했습니다.`}
        </p>
        <button
          type="button"
          onClick={goBack}
          className="text-body text-[#9CC8FF] cursor-pointer whitespace-nowrap"
        >
          이전
        </button>
        <span className="text-static-white flex items-center">
          <CloseIcon size={14} onClose={hide} />
        </span>
      </div>
    </div>
  );
};

export default MoveSnackbar;
