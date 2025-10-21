export type WithId<T> = T & { id: string };

export interface Transcript {
  courseId: string;
  courseName: string;
  sessionId: string;
  sessionName: string;
  status: "Processing" | "Completed" | "Failed";
  uploadDate: string;
  content: string;
  ownerId: string;
  progress?: number;
}

export interface Session {
  name: string;
  transcriptId?: string;
}

export interface Course {
  name: string;
  description: string;
  ownerId: string;
}
