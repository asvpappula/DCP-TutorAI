"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Upload, MoreVertical, Trash2 } from "lucide-react";
import { getCourses, saveCourses, getTranscripts, saveTranscripts } from "@/lib/data";
import type { Course, Session, Transcript } from "@/lib/types";
import { AddCourseDialog } from "@/components/admin/add-course-dialog";
import { AddSessionDialog } from "@/components/admin/add-session-dialog";
import { UploadTranscriptDialog } from "@/components/admin/upload-transcript-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [isAddCourseOpen, setAddCourseOpen] = useState(false);
  const [isAddSessionOpen, setAddSessionOpen] = useState(false);
  const [isUploadOpen, setUploadOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [isCourseDeleteDialogOpen, setCourseDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);
  const [sessionToUpload, setSessionToUpload] = useState<{
    session: Session;
    courseName: string;
  } | null>(null);

  const [isSessionDeleteDialogOpen, setSessionDeleteDialogOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<{courseId: string; sessionId: string} | null>(null);


  useEffect(() => {
    setCourses(getCourses());
    setTranscripts(getTranscripts());
  }, []);

  const updateCourses = (newCourses: Course[]) => {
    setCourses(newCourses);
    saveCourses(newCourses);
  };

  const updateTranscripts = (newTranscripts: Transcript[]) => {
    setTranscripts(newTranscripts);
    saveTranscripts(newTranscripts);
  };

  const handleAddCourse = (newCourse: Omit<Course, "id" | "sessions">) => {
    const updatedCourses = [
      ...courses,
      { ...newCourse, id: `c${Date.now()}`, sessions: [] },
    ];
    updateCourses(updatedCourses);
  };

  const handleAddSession = (newSession: Omit<Session, "id">) => {
    if (!selectedCourseId) return;
    const updatedCourses = courses.map((c) =>
      c.id === selectedCourseId
        ? {
            ...c,
            sessions: [
              ...c.sessions,
              { ...newSession, id: `s${Date.now()}` },
            ],
          }
        : c
    );
    updateCourses(updatedCourses);
  };

  const handleUploadComplete = (
    sessionId: string,
    transcriptId: string,
    transcriptContent: string
  ) => {
    const newTranscript: Transcript = {
      id: transcriptId,
      courseName: sessionToUpload!.courseName,
      sessionName: sessionToUpload!.session.name,
      status: "Completed", // Or "Processing" if you have a backend
      uploadDate: new Date().toISOString().split("T")[0],
      content: transcriptContent,
    };
    updateTranscripts([...transcripts, newTranscript]);

    const updatedCourses = courses.map((c) => ({
      ...c,
      sessions: c.sessions.map((s) =>
        s.id === sessionId ? { ...s, transcriptId } : s
      ),
    }));
    updateCourses(updatedCourses);

    setUploadOpen(false);
    setSessionToUpload(null);
  };

  const handleDeleteCourse = (courseId: string) => {
    // Also delete associated transcripts
    const course = courses.find((c) => c.id === courseId);
    if (course) {
      const transcriptIdsToDelete = new Set(course.sessions.map(s => s.transcriptId));
      updateTranscripts(transcripts.filter(t => !transcriptIdsToDelete.has(t.id)));
    }
    updateCourses(courses.filter((c) => c.id !== courseId));
    setCourseDeleteDialogOpen(false);
    setCourseToDelete(null);
  };

  const openCourseDeleteDialog = (courseId: string) => {
    setCourseToDelete(courseId);
    setCourseDeleteDialogOpen(true);
  };

  const handleDeleteSession = (courseId: string, sessionId: string) => {
    let transcriptIdToDelete: string | undefined;
    const updatedCourses = courses.map(course => {
      if (course.id === courseId) {
        const sessionToDelete = course.sessions.find(s => s.id === sessionId);
        transcriptIdToDelete = sessionToDelete?.transcriptId;
        return {
          ...course,
          sessions: course.sessions.filter(s => s.id !== sessionId)
        };
      }
      return course;
    });

    if (transcriptIdToDelete) {
      updateTranscripts(transcripts.filter(t => t.id !== transcriptIdToDelete));
    }
    updateCourses(updatedCourses);
    setSessionDeleteDialogOpen(false);
    setSessionToDelete(null);
  };

  const openSessionDeleteDialog = (courseId: string, sessionId: string) => {
    setSessionToDelete({ courseId, sessionId });
    setSessionDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-2xl font-bold">Courses</h1>
          <p className="text-muted-foreground">
            Manage your courses, sessions, and transcripts.
          </p>
        </div>
        <Button onClick={() => setAddCourseOpen(true)}>
          <Plus className="-ml-1 mr-2 h-4 w-4" />
          Add Course
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="font-headline">{course.name}</CardTitle>
                  <CardDescription>{course.description}</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit Course</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => openCourseDeleteDialog(course.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Course
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <h4 className="mb-2 text-sm font-medium">Sessions</h4>
              <div className="space-y-2">
                {course.sessions.map((session) => {
                  const transcript = transcripts.find(
                    (t) => t.id === session.transcriptId
                  );
                  return (
                    <div
                      key={session.id}
                      className="flex items-center justify-between rounded-md border p-2"
                    >
                      <p className="text-sm">{session.name}</p>
                      <div className="flex items-center gap-1">
                        {transcript ? (
                          <span className="pr-2 text-xs text-[hsl(var(--chart-2))]">
                            Transcript Uploaded
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSessionToUpload({
                                session,
                                courseName: course.name,
                              });
                              setUploadOpen(true);
                            }}
                          >
                            <Upload className="mr-2 h-3 w-3" /> Upload
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit Session</DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => openSessionDeleteDialog(course.id, session.id)}
                            >
                               <Trash2 className="mr-2 h-4 w-4" />
                              Delete Session
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
            <CardFooter>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setSelectedCourseId(course.id);
                  setAddSessionOpen(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" /> Add Session
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <AddCourseDialog
        open={isAddCourseOpen}
        onOpenChange={setAddCourseOpen}
        onAddCourse={handleAddCourse}
      />
      {selectedCourseId && (
        <AddSessionDialog
          open={isAddSessionOpen}
          onOpenChange={setAddSessionOpen}
          onAddSession={handleAddSession}
        />
      )}
      {sessionToUpload && (
        <UploadTranscriptDialog
          open={isUploadOpen}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setSessionToUpload(null);
            }
            setUploadOpen(isOpen);
          }}
          session={sessionToUpload.session}
          courseName={sessionToUpload.courseName}
          onUploadComplete={handleUploadComplete}
        />
      )}
      <AlertDialog
        open={isCourseDeleteDialogOpen}
        onOpenChange={setCourseDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              course and all of its associated sessions and transcripts.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => courseToDelete && handleDeleteCourse(courseToDelete)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <AlertDialog
        open={isSessionDeleteDialogOpen}
        onOpenChange={setSessionDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              session and its associated transcript.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => sessionToDelete && handleDeleteSession(sessionToDelete.courseId, sessionToDelete.sessionId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}
