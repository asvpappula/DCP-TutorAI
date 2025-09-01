import type { Course, Transcript } from "./types";

function safeJsonParse<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") {
    return defaultValue;
  }
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error parsing localStorage key "${key}":`, error);
    return defaultValue;
  }
}

// Courses
export const getCourses = (): Course[] => {
  return safeJsonParse<Course[]>("courses", []);
};

export const saveCourses = (courses: Course[]) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("courses", JSON.stringify(courses));
  }
};

// Transcripts
export const getTranscripts = (): Transcript[] => {
    return safeJsonParse<Transcript[]>("transcripts", []);
}

export const saveTranscripts = (transcripts: Transcript[]) => {
    if (typeof window !== "undefined") {
        window.localStorage.setItem("transcripts", JSON.stringify(transcripts));
    }
}
