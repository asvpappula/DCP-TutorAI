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
import { getTranscripts } from "@/lib/data";
import type { Transcript } from "@/lib/types";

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

  useEffect(() => {
    setTranscripts(getTranscripts());
  }, []);


  return (
    <div className="p-4 sm:p-6">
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
              {transcripts.map((transcript) => (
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
