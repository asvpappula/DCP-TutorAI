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
import { getTranscripts, saveTranscripts, saveCourses } from "@/lib/data";
import type { Transcript } from "@/lib/types";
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
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [isClearDataOpen, setClearDataOpen] = useState(false);


  useEffect(() => {
    setTranscripts(getTranscripts());
  }, []);

  const handleClearData = () => {
    saveCourses([]);
    saveTranscripts([]);
    setTranscripts([]);
    setClearDataOpen(false);
  };


  return (
    <div className="p-4 sm:p-6 space-y-6">
       <div className="flex items-center justify-between">
          <CardTitle className="font-headline">
            Transcript Processing Status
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
                </AlertDialogDescription>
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
      <Card>
        <CardHeader>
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
              transcripts.map((transcript) => (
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
