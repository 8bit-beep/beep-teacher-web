"use client";

import { Attendance } from "@/entities/attendances/types";
import { useRoomStore } from "@/shared/stores/room";
import ChevronIcon from "@/shared/icons/ChevronIcon";
import { useMoveSnackbarStore } from "../stores/move-snackbar";

interface Props {
  data: Attendance;
}

const MovedStudentItem = ({ data }: Props) => {
  const { room, setRoom } = useRoomStore();
  const openSnackbar = useMoveSnackbarStore((state) => state.open);
  const targetRoom = data.room;

  const moveToRoom = () => {
    if (!targetRoom) return;
    setRoom({
      id: targetRoom.id,
      name: targetRoom.name,
      grade: null,
      classNumber: null,
      floor: 0,
    });
    if (room) openSnackbar(room, { id: targetRoom.id, name: targetRoom.name });
  };

  return (
    <button
      type="button"
      disabled={!targetRoom}
      onClick={moveToRoom}
      className="w-full h-15 flex items-center px-4 gap-2.5 min-[453px]:gap-4 border-b border-greyscale-20 min-[453px]:border-b-0 bg-static-white cursor-pointer disabled:cursor-default text-left"
    >
      <div className="w-5 shrink-0" />
      <p className="text-caption1 min-[453px]:text-body inline-block w-9 text-greyscale-40">
        {data.studentId}
      </p>
      <p className="text-body min-[453px]:text-h4 text-greyscale-40">
        {data.name}
      </p>
      <div className="flex-1" />
      {targetRoom ? (
        <span className="flex items-center gap-1.5">
          <p className="text-caption1 min-[453px]:text-body text-greyscale-40 whitespace-nowrap">
            {data.typeName
              ? `${data.typeName} · ${targetRoom.name}`
              : targetRoom.name}
          </p>
          <ChevronIcon size={16} rotate={-90} className="text-greyscale-40" />
        </span>
      ) : (
        <p className="text-caption1 min-[453px]:text-body text-greyscale-40 whitespace-nowrap">
          등록된 스케줄이 없습니다.
        </p>
      )}
    </button>
  );
};

export default MovedStudentItem;
