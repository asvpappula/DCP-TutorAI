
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
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

function StatusBadge({ status, progress }: { status: Transcript["status"], progress?: number }) {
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
      <div className="flex items-center gap-2">
         <Progress value={progress} className="h-2 w-24 bg-muted" />
         <span className="text-muted-foreground text-xs">Processing...</span>
      </div>
    );
  }
  return <Badge variant="destructive">Failed</Badge>;
}

export default function AdminDashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [isClearDataOpen, setClearDataOpen] = useState(false);
  const { toast } = useToast();


  useEffect(() => {
    setCourses(getCourses());
    setTranscripts(getTranscripts());
  }, []);

  const handleClearTranscripts = () => {
    // Clear all transcripts
    saveTranscripts([]);
    setTranscripts([]);

    // Go through existing courses and remove transcript associations
    const updatedCourses = courses.map(course => {
      return {
        ...course,
        sessions: course.sessions.map(session => {
          const { transcriptId, ...rest } = session;
          return rest;
        })
      };
    });
    saveCourses(updatedCourses);
    setCourses(updatedCourses);
    setClearDataOpen(false);
  };

  const handleUploadStart = (pendingTranscripts: Transcript[]) => {
     setTranscripts(prev => [...pendingTranscripts, ...prev]);
  }

  const handleSingleUploadSuccess = (
    updatedTranscript: Transcript,
    newCourseData?: Omit<Course, 'id' | 'sessions'>,
    courseId?: string
  ) => {
    setCourses(prevCourses => {
        let finalCourses = [...prevCourses];
        let associatedCourseId = courseId;
        
        // Step 1: If a new course needs to be created, create it first.
        if (newCourseData && !courseId) {
            const newCourse: Course = {
                ...newCourseData,
                id: `c${Date.now()}-${Math.random().toString(36).substring(7)}`,
                sessions: [],
            };
            finalCourses.push(newCourse);
            associatedCourseId = newCourse.id;
        }

        // Step 2: Add the new session to the correct course (either new or existing).
        if (associatedCourseId) {
            finalCourses = finalCourses.map(course => {
                if (course.id === associatedCourseId) {
                    const newSession: Session = {
                        id: `s${Date.now()}-${Math.random().toString(36).substring(7)}`,
                        name: updatedTranscript.sessionName,
                        transcriptId: updatedTranscript.id,
                    };
                    return {
                        ...course,
                        sessions: [...course.sessions, newSession],
                    };
                }
                return course;
            });
        }

        saveCourses(finalCourses);
        return finalCourses;
    });

    // Step 3: Update the placeholder transcript to its final "Completed" state.
    setTranscripts(prevTranscripts => {
        const newTranscripts = prevTranscripts.map(t =>
            t.id === updatedTranscript.id ? updatedTranscript : t
        );
        saveTranscripts(newTranscripts);
        return newTranscripts;
    });
  };

  const handleUploadProgress = (tempId: string, progress: number) => {
    setTranscripts(prev => prev.map(t => t.id === tempId ? {...t, progress} : t));
  }

  const handleUploadComplete = (totalFiles: number, completedCount: number) => {
    toast({
      title: "Upload Complete",
      description: `${completedCount} of ${totalFiles} files processed successfully.`,
      variant: completedCount < totalFiles ? "destructive" : "default",
    });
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
                Clear All Transcripts
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all
                  transcripts and disassociate them from your courses. Your courses will not be deleted.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                   className="bg-destructive hover:bg-destructive/90"
                  onClick={handleClearTranscripts}
                >
                  Clear Transcripts
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

      <SmartUploadCard 
        onUploadStart={handleUploadStart}
        onSingleUploadSuccess={handleSingleUploadSuccess}
        onUploadProgress={handleUploadProgress}
        onUploadComplete={handleUploadComplete}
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
              transcripts.sort((a,b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()).map((transcript) => (
                <TableRow key={transcript.id}>
                  <TableCell className="font-medium">
                    {transcript.courseName}
                  </TableCell>
                  <TableCell>{transcript.sessionName}</TableCell>
                  <TableCell>{transcript.uploadDate}</TableCell>
                  <TableCell className="text-right">
                    <StatusBadge status={transcript.status} progress={transcript.progress} />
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
