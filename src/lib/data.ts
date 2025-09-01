import type { Course, Transcript } from "./types";
import { mockCourses, mockTranscripts } from "./mock-data";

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
const getStoredCourses = (): Course[] => {
  return safeJsonParse<Course[]>("courses", []);
};

const initializeCourses = (): Course[] => {
  const storedCourses = getStoredCourses();
  if (storedCourses.length === 0) {
    saveCourses(mockCourses);
    return mockCourses;
  }
  return storedCourses;
};

export const getCourses = (): Course[] => {
  return initializeCourses();
};

export const saveCourses = (courses: Course[]) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("courses", JSON.stringify(courses));
  }
};

// Transcripts
const getStoredTranscripts = (): Transcript[] => {
    return safeJsonParse<Transcript[]>("transcripts", []);
};

const initializeTranscripts = (): Transcript[] => {
    const storedTranscripts = getStoredTranscripts();
    if (storedTranscripts.length === 0) {
        saveTranscripts(mockTranscripts);
        return mockTranscripts;
    }
    return storedTranscripts;
}

export const getTranscripts = (): Transcript[] => {
    return initializeTranscripts();
}

export const saveTranscripts = (transcripts: Transcript[]) => {
    if (typeof window !== "undefined") {
        window.localStorage.setItem("transcripts", JSON.stringify(transcripts));
    }
}
