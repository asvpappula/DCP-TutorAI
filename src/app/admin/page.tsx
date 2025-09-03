
"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getTranscripts, saveTranscripts, saveCourses, getCourses } from "@/lib/data";
import type { Course, Session, Transcript } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { SmartUploadCard } from "@/components/admin/smart-upload-card";

function StatusBadge({ status }: { status: Transcript["status"] }) {
  if (status === "Completed") {
    return (
      <Badge
        variant="outline"
        className="border-[hsl(var(--chart-2))] text-[hsl(var(--chart-2))]"
      >
        Completed
      </Badge>
    );
  }
  if (status === "Processing") {
    return (
      <Badge
        variant="outline"
        className="border-[hsl(var(--chart-1))] text-[hsl(var(--chart-1))]"
      >
        Processing
      </Badge>
    );
  }
  return <Badge variant="destructive">Failed</Badge>;
}

export default function AdminDashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [isClearDataOpen, setClearDataOpen] = useState(false);


  useEffect(() => {
    setCourses(getCourses());
    setTranscripts(getTranscripts());
  }, []);

  const handleClearData = () => {
    saveCourses([]);
    saveTranscripts([]);
    setTranscripts([]);
    setCourses([]);
    setClearDataOpen(false);
  };

  const handleBatchUploadComplete = (
    newCourses: Course[],
    newTranscripts: Transcript[],
    courseUpdates: Record<string, Session[]>
  ) => {
    setCourses(prevCourses => {
      const updatedCourses = prevCourses.map(course => {
        if (courseUpdates[course.id]) {
          return {
            ...course,
            sessions: [...course.sessions, ...courseUpdates[course.id]],
          };
        }
        return course;
      });
      const finalCourses = [...updatedCourses, ...newCourses];
      saveCourses(finalCourses);
      return finalCourses;
    });

    setTranscripts(prevTranscripts => {
      const finalTranscripts = [...prevTranscripts, ...newTranscripts];
      saveTranscripts(finalTranscripts);
      return finalTranscripts;
    });
  };

  const handleSmartUploadComplete = (
    courseId: string,
    sessionName: string,
    transcriptId: string,
    transcriptContent: string
  ) => {
    // This function is kept for compatibility but the batch one is preferred for multi-upload
    const courseName = courses.find((c) => c.id === courseId)?.name || "Unknown Course";
    const newTranscript: Transcript = {
      id: transcriptId,
      courseName,
      sessionName,
      status: "Completed",
      uploadDate: new Date().toISOString().split("T")[0],
      content: transcriptContent,
    };
    const updatedTranscripts = [...transcripts, newTranscript];
    setTranscripts(updatedTranscripts);
    saveTranscripts(updatedTranscripts);

    // 2. Create the new session and add it to the correct course
    const newSession = { id: `s${Date.now()}`, name: sessionName, transcriptId };
    const updatedCourses = courses.map((c) =>
      c.id === courseId
        ? {
            ...c,
            sessions: [...c.sessions, newSession],
          }
        : c
    );
    setCourses(updatedCourses);
    saveCourses(updatedCourses);
  };

  const handleNewCourseAndUploadComplete = (
    newCourseData: Omit<Course, 'id' | 'sessions'>,
    sessionName: string,
    transcriptId: string,
    transcriptContent: string
  ) => {
    // This function is kept for compatibility but the batch one is preferred for multi-upload
    const newCourse: Course = {
      ...newCourseData,
      id: `c${Date.now()}`,
      sessions: [],
    }

    const newTranscript: Transcript = {
      id: transcriptId,
      courseName: newCourse.name,
      sessionName,
      status: "Completed",
      uploadDate: new Date().toISOString().split("T")[0],
      content: transcriptContent,
    };

    const newSession = { id: `s${Date.now()}`, name: sessionName, transcriptId };
    newCourse.sessions.push(newSession);

    const updatedCourses = [...courses, newCourse];
    setCourses(updatedCourses);
    saveCourses(updatedCourses);

    const updatedTranscripts = [...transcripts, newTranscript];
    setTranscripts(updatedTranscripts);
    saveTranscripts(updatedTranscripts);
  }


  return (
    <div className="p-4 sm:p-6 space-y-6">
       <div className="flex items-center justify-between">
          <CardTitle className="font-headline">
            Dashboard
          </CardTitle>
          <AlertDialog open={isClearDataOpen} onOpenChange={setClearDataOpen}>
            <AlertDialogTrigger asChild>
               <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All Data
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all
                  courses and transcripts from your local browser storage.
                </"AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                   className="bg-destructive hover:bg-destructive/90"
                  onClick={handleClearData}
                >
                  Delete All Data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

      <SmartUploadCard 
        onUploadComplete={handleSmartUploadComplete} 
        onNewCourseAndUploadComplete={handleNewCourseAndUploadComplete}
        onBatchUploadComplete={handleBatchUploadComplete}
        courses={courses} />

      <Card>
        <CardHeader>
        <CardTitle className="font-headline">
            Transcript Processing Status
          </CardTitle>
          <CardDescription>
            Monitor the status of all uploaded course transcripts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Upload Date</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transcripts.length === 0 ? (
                 <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No transcripts found.
                  </TableCell>
                </TableRow>
              ) : (
              transcripts.sort((a,b) => b.uploadDate.localeCompare(a.uploadDate)).map((transcript) => (
                <TableRow key={transcript.id}>
                  <TableCell className="font-medium">
                    {transcript.courseName}
                  </TableCell>
                  <TableCell>{transcript.sessionName}</TableCell>
                  <TableCell>{transcript.uploadDate}</TableCell>
                  <TableCell className="text-right">
                    <StatusBadge status={transcript.status} />
                  </TableCell>
                </TableRow>
              )))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
