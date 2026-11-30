import { Room } from "@/entities/rooms/types";
import { create } from "zustand";

interface MoveTarget {
  id: number;
  name: string;
}

interface State {
  openCount: number;
  fromRoom: Room | null;
  toRoom: MoveTarget | null;
  open: (fromRoom: Room, toRoom: MoveTarget) => void;
  close: () => void;
}

export const useMoveSnackbarStore = create<State>((set) => ({
  openCount: 0,
  fromRoom: null,
  toRoom: null,
  open: (fromRoom, toRoom) =>
    set((state) => ({ fromRoom, toRoom, openCount: state.openCount + 1 })),
  close: () => set({ fromRoom: null, toRoom: null }),
}));
