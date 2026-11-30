import { AttendType } from "@/entities/attend-types/types";
import { Checkpoint } from "@/entities/checkpoints/types";

export interface Attendance {
  userId: number;
  name: string;
  studentId: string;
  username: string;
  statuses: AttendanceStatus[];
  isLate: boolean;
  room?: AttendanceRoom | null;
  typeName?: string | null;
}

export interface AttendanceRoom {
  id: number;
  name: string;
}

export interface AttendanceStatus {
  checkpoint: Omit<Checkpoint, "startAt" | "endAt" | "attendanceStartAt" | "attendanceEndAt">;
  status: AttendType | null;
}