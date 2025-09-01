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
import { Plus, Upload, MoreVertical } from "lucide-react";
import { mockCourses, mockTranscripts } from "@/lib/mock-data";
import type { Course, Session } from "@/lib/types";
import { AddCourseDialog } from "@/components/admin/add-course-dialog";
import { AddSessionDialog } from "@/components/admin/add-session-dialog";
import { UploadTranscriptDialog } from "@/components/admin/upload-transcript-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [isAddCourseOpen, setAddCourseOpen] = useState(false);
  const [isAddSessionOpen, setAddSessionOpen] = useState(false);
  const [isUploadOpen, setUploadOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const handleAddCourse = (newCourse: Omit<Course, "id" | "sessions">) => {
    setCourses((prev) => [
      ...prev,
      { ...newCourse, id: `c${prev.length + 1}`, sessions: [] },
    ]);
  };

  const handleAddSession = (newSession: Omit<Session, "id">) => {
    if (!selectedCourseId) return;
    setCourses((prev) =>
      prev.map((c) =>
        c.id === selectedCourseId
          ? {
              ...c,
              sessions: [...c.sessions, { ...newSession, id: `s${Math.random()}` }],
            }
          : c
      )
    );
  };

  const findCourseBySession = (sessionId: string) => {
    return courses.find((c) => c.sessions.some((s) => s.id === sessionId));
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
              <CardTitle className="font-headline">{course.name}</CardTitle>
              <CardDescription>{course.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <h4 className="mb-2 text-sm font-medium">Sessions</h4>
              <div className="space-y-2">
                {course.sessions.map((session) => {
                  const transcript = mockTranscripts.find(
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
                              setSelectedSession(session);
                              const courseForSession = findCourseBySession(
                                session.id
                              );
                              if (courseForSession)
                                setSelectedCourseId(courseForSession.id);
                              setUploadOpen(true);
                            }}
                          >
                            <Upload className="mr-2 h-3 w-3" /> Upload
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>Edit Session</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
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
      {selectedSession && selectedCourseId && (
        <UploadTranscriptDialog
          open={isUploadOpen}
          onOpenChange={setUploadOpen}
          session={selectedSession}
          courseName={courses.find((c) => c.id === selectedCourseId)?.name || ""}
        />
      )}
    </div>
  );
}
