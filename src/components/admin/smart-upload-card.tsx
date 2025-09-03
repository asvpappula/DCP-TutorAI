
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { classifyAndNameTranscript } from "@/ai/flows/classify-and-name-transcript";
import type { Course, Session, Transcript } from "@/lib/types";
import { Lightbulb, UploadCloud } from "lucide-react";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_FILE_TYPES = ["text/plain", "text/vtt"];

const formSchema = z.object({
  transcriptFiles: z
    .any()
    .refine((files) => files?.length > 0, "At least one transcript file is required.")
    .refine(
      (files) => Array.from(files).every((file: any) => file.size <= MAX_FILE_SIZE),
      `Max file size for each file is 5MB.`
    )
    .refine(
      (files) => Array.from(files).every((file: any) => ACCEPTED_FILE_TYPES.includes(file.type)),
      "Only .txt and .vtt files are accepted."
    ),
});


type SmartUploadCardProps = {
  courses: Course[];
  onUploadComplete: (
    courseId: string,
    sessionName: string,
    transcriptId: string,
    transcriptContent: string
  ) => void;
  onNewCourseAndUploadComplete: (
    newCourse: Omit<Course, 'id' | 'sessions'>,
    sessionName: string,
    transcriptId: string,
    transcriptContent: string
  ) => void;
  onBatchUploadComplete: (newCourses: Course[], newTranscripts: Transcript[]) => void;
};

type UploadResult = {
  status: "success" | "error";
  courseId?: string;
  newCourse?: Omit<Course, 'id' | 'sessions'>;
  sessionName: string;
  transcriptContent: string;
  fileName: string;
};


export function SmartUploadCard({
  courses,
  onUploadComplete,
  onNewCourseAndUploadComplete,
  onBatchUploadComplete,
}: SmartUploadCardProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true);
    const files = Array.from(values.transcriptFiles as FileList);

    toast({
      title: "Starting Upload...",
      description: `Uploading and processing ${files.length} file(s).`,
    });

    const results: UploadResult[] = await Promise.all(
      files.map(async (file) => {
        try {
          const transcriptContent = await file.text();
          const classification = await classifyAndNameTranscript({
            transcript: transcriptContent,
            courses: courses.map(({ id, name, description }) => ({ id, name, description })),
          });

          if (classification.courseId) {
            return {
              status: "success",
              courseId: classification.courseId,
              sessionName: classification.sessionName,
              transcriptContent,
              fileName: file.name,
            };
          } else if (classification.newCourseName && classification.newCourseDescription) {
            return {
              status: "success",
              newCourse: {
                name: classification.newCourseName,
                description: classification.newCourseDescription,
              },
              sessionName: classification.sessionName,
              transcriptContent,
              fileName: file.name,
            };
          } else {
            throw new Error("AI could not classify the transcript.");
          }
        } catch (error) {
          console.error(`Failed to process file ${file.name}:`, error);
          return {
            status: "error",
            sessionName: "", // These fields are placeholders for the error case
            transcriptContent: "",
            fileName: file.name,
          };
        }
      })
    );

    const successfulUploads = results.filter((r) => r.status === 'success');
    const failedUploads = results.filter((r) => r.status === 'error');

    if (successfulUploads.length > 0) {
      const newTranscripts: Transcript[] = [];
      const newCourses: Course[] = [];
      const courseUpdates: Record<string, Session[]> = {}; // courseId -> new sessions

      successfulUploads.forEach(result => {
        let courseId = result.courseId;
        const transcriptId = `t${Date.now()}-${Math.random()}`;
        const newSession: Session = { id: `s${Date.now()}-${Math.random()}`, name: result.sessionName, transcriptId };
        
        let courseName = "";

        // Handle case where a new course needs to be created
        if (result.newCourse) {
          const newCourse: Course = {
            ...result.newCourse,
            id: `c${Date.now()}-${Math.random()}`,
            sessions: [newSession],
          };
          newCourses.push(newCourse);
          courseId = newCourse.id;
          courseName = newCourse.name;
        } else if (courseId) {
            // Handle case where session is added to existing course
            if (!courseUpdates[courseId]) {
                courseUpdates[courseId] = [];
            }
            courseUpdates[courseId].push(newSession);
            courseName = courses.find(c => c.id === courseId)?.name || 'Unknown Course';
        }
        
        // Create the new transcript
        newTranscripts.push({
          id: transcriptId,
          courseName: courseName,
          sessionName: result.sessionName,
          status: "Completed",
          uploadDate: new Date().toISOString().split("T")[0],
          content: result.transcriptContent,
        });

      });
      onBatchUploadComplete(newCourses, newTranscripts, courseUpdates);
    }
    
    toast({
        title: "Upload Complete",
        description: `${successfulUploads.length} files processed successfully, ${failedUploads.length} files failed.`,
        variant: failedUploads.length > 0 ? "destructive" : "default",
    });

    form.reset({ transcriptFiles: [] });
    setIsUploading(false);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <Lightbulb className="text-accent h-6 w-6" />
            <CardTitle className="font-headline">Smart Upload</CardTitle>
        </div>
        <CardDescription>
          Drop one or more transcript files here. The AI will automatically organize them into the correct course, creating a new one if necessary.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="transcriptFiles"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transcript File(s) (.txt, .vtt)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept=".txt,.vtt"
                      multiple
                      onChange={(e) => field.onChange(e.target.files)}
                      disabled={isUploading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isUploading}>
                <UploadCloud className="mr-2 h-4 w-4" />
              {isUploading ? "Analyzing & Organizing..." : "Upload & Auto-Organize"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
