
export interface Transcript {
  id: string;
  sessionName: string;
  courseName: string;
  status: "Processing" | "Completed" | "Failed";
  uploadDate: string;
  content: string;
  progress?: number;
}

export interface Session {
  id: string;
  name: string;
  transcriptId?: string;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  sessions: Session[];
}
