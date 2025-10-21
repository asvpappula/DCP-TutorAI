
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, Upload, MoreVertical, Trash2, Edit } from "lucide-react";
import {
  createCourse,
  createSession,
  deleteCourse,
  deleteSession,
} from "@/lib/data";
import type { Course, Session, Transcript, WithId } from "@/lib/types";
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

export default function AdminCoursesPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isAddCourseOpen, setAddCourseOpen] = useState(false);
  const [isAddSessionOpen, setAddSessionOpen] = useState(false);
  
  // This state will be used for both editing an existing course and adding a new one.
  const [courseToEdit, setCourseToEdit] = useState<WithId<Course> | undefined>(undefined);

  const [isUploadOpen, setUploadOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const [isCourseDeleteDialogOpen, setCourseDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<string | null>(null);
  
  const [sessionToUpload, setSessionToUpload] = useState<{
    session: WithId<Session>;
    courseName: string;
    courseId: string;
  } | null>(null);

  const [isSessionDeleteDialogOpen, setSessionDeleteDialogOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<{courseId: string; sessionId: string} | null>(null);
  
  // Fetch Courses
  const coursesQuery = useMemoFirebase(
    () => (firestore && user) ? query(collection(firestore, 'courses'), where('ownerId', '==', user.uid)) : null,
    [firestore, user]
  );
  const { data: courses } = useCollection<Course>(coursesQuery);

  // Fetch Transcripts
  const transcriptsQuery = useMemoFirebase(
    () => (firestore && user) ? query(collection(firestore, 'transcripts'), where('ownerId', '==', user.uid)) : null,
    [firestore, user]
  );
  const { data: transcripts } = useCollection<Transcript>(transcriptsQuery);

  // Fetch Sessions for each course
  const courseSessions: Record<string, WithId<Session>[]> = {};
  courses?.forEach(course => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const sessionsQuery = useMemoFirebase(
      () => firestore ? collection(firestore, `courses/${course.id}/sessions`) : null,
      [firestore, course.id]
    );
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { data: sessions } = useCollection<Session>(sessionsQuery);
    courseSessions[course.id] = sessions || [];
  });


  const handleSaveCourse = async (courseData: Omit<Course, "ownerId">) => {
    if (!firestore || !user) return;
    
    await createCourse(firestore, { ...courseData, ownerId: user.uid });

    toast({
      title: "Course Added",
      description: `"${courseData.name}" has been successfully added.`,
    });
    
    setAddCourseOpen(false);
  };

  const handleAddSession = async (sessionData: Omit<Session, "id">) => {
    if (!firestore || !selectedCourseId) return;

    await createSession(firestore, selectedCourseId, sessionData);

    toast({
      title: "Session Added",
      description: `A new session has been added.`,
    });

    setAddSessionOpen(false);
  };


  const handleDeleteCourse = async (courseId: string) => {
    if (!firestore) return;
    await deleteCourse(firestore, courseId);
    setCourseDeleteDialogOpen(false);
    setCourseToDelete(null);
     toast({
      title: "Course Deleted",
      description: "The course and all its content have been deleted.",
      variant: "destructive"
    });
  };

  const openCourseDeleteDialog = (courseId: string) => {
    setCourseToDelete(courseId);
    setCourseDeleteDialogOpen(true);
  };

  const handleDeleteSession = async (courseId: string, sessionId: string) => {
    if (!firestore) return;
    await deleteSession(firestore, courseId, sessionId);
    setSessionDeleteDialogOpen(false);
    setSessionToDelete(null);
    toast({
      title: "Session Deleted",
      description: "The session and its transcript have been deleted.",
      variant: "destructive"
    });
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
        {courses?.map((course) => (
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
                    <DropdownMenuItem disabled>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Course
                      </DropdownMenuItem>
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
                {courseSessions[course.id]?.map((session) => {
                  const transcript = transcripts?.find(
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
                                courseId: course.id,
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
                            <DropdownMenuItem disabled>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Session</DropdownMenuItem>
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
        onAddCourse={handleSaveCourse}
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
          courseId={sessionToUpload.courseId}
          onUploadComplete={() => {
            setUploadOpen(false);
            setSessionToUpload(null);
          }}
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
