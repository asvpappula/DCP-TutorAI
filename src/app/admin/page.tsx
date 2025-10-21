
"use client";

import { useState } from "react";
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
import {
  clearAllUserTranscripts,
  createCourse,
  createSession,
  createTranscript,
  updateTranscript,
} from "@/lib/data";
import type { Course, Session, Transcript, WithId } from "@/lib/types";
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
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, updateDoc } from "firebase/firestore";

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
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isClearDataOpen, setClearDataOpen] = useState(false);
  const [localTranscripts, setLocalTranscripts] = useState<WithId<Transcript>[]>([]);


  const coursesQuery = useMemoFirebase(
    () => (firestore && user) ? query(collection(firestore, 'courses'), where('ownerId', '==', user.uid)) : null,
    [firestore, user]
  );
  const { data: courses } = useCollection<Course>(coursesQuery);

  const transcriptsQuery = useMemoFirebase(
    () => (firestore && user) ? query(collection(firestore, 'transcripts'), where('ownerId', '==', user.uid), orderBy('uploadDate', 'desc')) : null,
    [firestore, user]
  );
  const { data: firestoreTranscripts } = useCollection<Transcript>(transcriptsQuery);
  
  const allTranscripts = [...localTranscripts, ...(firestoreTranscripts || [])]
    .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i)
    .sort((a,b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());

  const handleClearTranscripts = async () => {
    if (!firestore || !user) return;
    await clearAllUserTranscripts(firestore, user.uid);
    setClearDataOpen(false);
    toast({
      title: "Transcripts Cleared",
      description: "All transcript data has been successfully deleted.",
    });
  };

  const handleUploadStart = (pendingTranscripts: WithId<Transcript>[]) => {
     setLocalTranscripts(prev => [...pendingTranscripts, ...prev]);
  }

 const handleSingleUploadSuccess = async (
    tempId: string,
    classification: { courseId: string | null; sessionName: string; newCourseName?: string; newCourseDescription?: string; },
    transcriptContent: string
) => {
    if (!firestore || !user) return;

    let finalCourseId = classification.courseId;
    let finalCourseName = "";

    // 1. Create a new course if needed
    if (!finalCourseId && classification.newCourseName) {
        const newCourse: Course = {
            name: classification.newCourseName,
            description: classification.newCourseDescription || 'AI-generated course description.',
            ownerId: user.uid,
        };
        finalCourseId = await createCourse(firestore, newCourse);
        finalCourseName = newCourse.name;
    } else {
        finalCourseName = courses?.find(c => c.id === finalCourseId)?.name || 'Unknown Course';
    }

    if (!finalCourseId) {
        throw new Error("Could not determine a course for the transcript.");
    }
    
    // 2. Create the session
    const sessionData: Session = { name: classification.sessionName };
    const sessionRef = await createSession(firestore, finalCourseId, sessionData);
    
    // 3. Create the transcript
    const transcriptData: Transcript = {
        courseId: finalCourseId,
        courseName: finalCourseName,
        sessionId: sessionRef.id,
        sessionName: classification.sessionName,
        content: transcriptContent,
        status: "Completed",
        uploadDate: new Date().toISOString().split("T")[0],
        ownerId: user.uid,
    };
    const transcriptId = await createTranscript(firestore, transcriptData);
    
    // 4. Update the session with the transcriptId
    await updateDoc(sessionRef, { transcriptId: transcriptId });


    // 5. Update UI
    setLocalTranscripts(prev => prev.filter(t => t.id !== tempId));
};


  const handleUploadProgress = (tempId: string, progress: number) => {
    setLocalTranscripts(prev => prev.map(t => t.id === tempId ? {...t, progress} : t));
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
               <Button variant="destructive" disabled={!user}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear All Transcripts
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all
                  transcripts and disassociate them from your courses. Your courses and sessions will not be deleted.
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
        courses={courses || []} />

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
              {allTranscripts.length === 0 ? (
                 <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No transcripts found.
                  </TableCell>
                </TableRow>
              ) : (
              allTranscripts.map((transcript) => (
                <TableRow key={transcript.id}>
                  <TableCell className="font-medium">
                    {transcript.courseName}
                  </TableCell>
                  <TableCell>{transcript.sessionName}</TableCell>
                  <TableCell>{transcript.uploadDate}</TableCell>
                  <TableCell className="text-right">
                    <StatusBadge status={transcript.status} progress={(transcript as any).progress} />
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
