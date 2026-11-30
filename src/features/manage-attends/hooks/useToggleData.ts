import { Room } from "@/entities/rooms/types";
import { useRoomStore } from "@/shared/stores/room";
import { useClassroomRoster } from "./useClassroomRoster";

export const useToggleData = (data: Room) => {
  const { attendances, counts } = useClassroomRoster(data);
  const { setRoom } = useRoomStore();

  const toggleOpen = () => {
    setRoom(data);
  };

  return {
    attendances,
    counts,
    toggleOpen,
  };
};
