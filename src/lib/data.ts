
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import type { Course, Session, Transcript, WithId } from './types';
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
} from '@/firebase';

// =======================================================================
// COURSES
// =======================================================================

/**
 * Creates a new course in Firestore.
 */
export async function createCourse(
  firestore: Firestore,
  course: Course
): Promise<string> {
  const coursesCollection = collection(firestore, 'courses');
  const docRef = await addDoc(coursesCollection, course);
  return docRef.id;
}

/**
 * Updates an existing course in Firestore.
 */
export function updateCourse(
  firestore: Firestore,
  courseId: string,
  course: Partial<Course>
) {
  const courseDoc = doc(firestore, 'courses', courseId);
  updateDocumentNonBlocking(courseDoc, course);
}

/**
 * Deletes a course and all of its associated sessions and transcripts.
 */
export async function deleteCourse(firestore: Firestore, courseId: string) {
  const batch = writeBatch(firestore);

  // 1. Delete all transcripts associated with the course
  const transcriptsCollection = collection(firestore, 'transcripts');
  const q = query(transcriptsCollection, where('courseId', '==', courseId));
  const querySnapshot = await getDocs(q);
  querySnapshot.forEach((doc) => {
    batch.delete(doc.ref);
  });

  // 2. Delete the course itself (sessions are a sub-collection and will be removed)
  const courseDoc = doc(firestore, 'courses', courseId);
  batch.delete(courseDoc);

  await batch.commit();
}

// =======================================================================
// SESSIONS
// =======================================================================

/**
 * Creates a new session within a course.
 */
export async function createSession(
  firestore: Firestore,
  courseId: string,
  session: Session
) {
  const sessionsCollection = collection(firestore, 'courses', courseId, 'sessions');
  const docRef = await addDoc(sessionsCollection, session);
  return docRef;
}


/**
 * Deletes a session from a course and its associated transcript.
 */
export async function deleteSession(
  firestore: Firestore,
  courseId: string,
  sessionId: string
) {
  const sessionDoc = doc(firestore, `courses/${courseId}/sessions/${sessionId}`);
  
  // Find the transcriptId to delete the transcript document as well
  const transcriptsQuery = query(collection(firestore, 'transcripts'), where('sessionId', '==', sessionId));
  const transcriptSnapshot = await getDocs(transcriptsQuery);

  if (!transcriptSnapshot.empty) {
    const transcriptDoc = transcriptSnapshot.docs[0];
    deleteDocumentNonBlocking(transcriptDoc.ref);
  }

  deleteDocumentNonBlocking(sessionDoc);
}


// =======================================================================
// TRANSCRIPTS
// =======================================================================

/**
 * Creates a new transcript document in Firestore.
 */
export async function createTranscript(
  firestore: Firestore,
  transcript: Transcript
): Promise<string> {
   const transcriptsCollection = collection(firestore, 'transcripts');
   const docRef = await addDoc(transcriptsCollection, transcript);
   return docRef.id;
}


/**
 * Updates a transcript in Firestore.
 */
export function updateTranscript(
  firestore: Firestore,
  transcriptId: string,
  data: Partial<Transcript>
) {
  const transcriptDoc = doc(firestore, 'transcripts', transcriptId);
  updateDocumentNonBlocking(transcriptDoc, data);
}

/**
 * Deletes all transcripts for a specific user and updates sessions.
 */
export async function clearAllUserTranscripts(firestore: Firestore, userId: string) {
  if (!userId) return;

  const batch = writeBatch(firestore);

  // 1. Delete all transcripts owned by the user
  const transcriptsQuery = query(collection(firestore, 'transcripts'), where('ownerId', '==', userId));
  const transcriptsSnapshot = await getDocs(transcriptsQuery);
  transcriptsSnapshot.forEach((doc) => {
    batch.delete(doc.ref);
  });
  
  // 2. Find all courses owned by the user
  const coursesQuery = query(collection(firestore, 'courses'), where('ownerId', '==', userId));
  const coursesSnapshot = await getDocs(coursesQuery);

  // 3. For each course, find its sessions and clear the transcriptId
  for (const courseDoc of coursesSnapshot.docs) {
    const sessionsQuery = query(collection(firestore, `courses/${courseDoc.id}/sessions`));
    const sessionsSnapshot = await getDocs(sessionsQuery);
    sessionsSnapshot.forEach(sessionDoc => {
       batch.update(sessionDoc.ref, { transcriptId: "" });
    });
  }

  await batch.commit();
}
