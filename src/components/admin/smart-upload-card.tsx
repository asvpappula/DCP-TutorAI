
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
import { classifyAndNameTranscript } from "@/ai/flows/classify-and-name-transcript";
import type { Course, Transcript } from "@/lib/types";
import { Lightbulb, UploadCloud } from "lucide-react";

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_FILE_TYPES = ["text/plain", "text/vtt"];

const formSchema = z.object({
  transcriptFiles: z
    .any()
    .refine((files) => files?.length > 0, "At least one transcript file is required.")
    .refine(
      (files) => !files || Array.from(files).every((file: any) => file.size <= MAX_FILE_SIZE),
      `Max file size for each file is 5MB.`
    )
    .refine(
      (files) => !files || Array.from(files).every((file: any) => ACCEPTED_FILE_TYPES.includes(file.type)),
      "Only .txt and .vtt files are accepted."
    ),
});


type SmartUploadCardProps = {
  courses: Course[];
  onUploadStart: (pendingTranscripts: Transcript[]) => void;
  onSingleUploadSuccess: (updatedTranscript: Transcript, newCourse?: Omit<Course, 'id' | 'sessions'>, courseId?: string) => void;
  onUploadProgress: (tempId: string, progress: number) => void;
  onUploadComplete: (totalFiles: number, completedCount: number) => void;
};


export function SmartUploadCard({
  courses,
  onUploadStart,
  onSingleUploadSuccess,
  onUploadProgress,
  onUploadComplete,
}: SmartUploadCardProps) {
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        transcriptFiles: undefined,
    }
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true);
    const files = Array.from(values.transcriptFiles as FileList);

    const pendingTranscripts: Transcript[] = files.map(file => ({
      id: `temp-${file.name}-${Date.now()}`,
      courseName: "Analyzing...",
      sessionName: file.name,
      status: "Processing",
      uploadDate: new Date().toISOString().split("T")[0],
      content: "",
      progress: 0,
    }));

    onUploadStart(pendingTranscripts);

    let completedCount = 0;

    const promises = files.map(async (file, index) => {
      const tempId = pendingTranscripts[index].id;
      try {
        const transcriptContent = await file.text();
        onUploadProgress(tempId, 50); // File read, now processing with AI

        const classification = await classifyAndNameTranscript({
          transcript: transcriptContent,
          courses: courses.map(({ id, name, description }) => ({ id, name, description })),
        });

        let courseId = classification.courseId;
        let courseName = "";
        let newCourseData: Omit<Course, 'id' | 'sessions'> | undefined;

        if (courseId) {
            courseName = courses.find(c => c.id === courseId)?.name || 'Unknown Course';
        } else if (classification.newCourseName && classification.newCourseDescription) {
            courseName = classification.newCourseName;
            newCourseData = { name: classification.newCourseName, description: classification.newCourseDescription };
        } else {
            // This case should ideally not be hit if the AI prompt is robust.
            // But as a fallback, we'll mark it as failed.
            throw new Error("AI could not classify the transcript or suggest a new course.");
        }
        
        const finalTranscript: Transcript = {
            id: tempId, // Keep tempId to match the placeholder
            courseName: courseName,
            sessionName: classification.sessionName,
            status: "Completed",
            uploadDate: new Date().toISOString().split("T")[0],
            content: transcriptContent,
            progress: 100,
        };
        
        onSingleUploadSuccess(finalTranscript, newCourseData, courseId);
        completedCount++;

      } catch (error) {
        console.error(`Failed to process file ${file.name}:`, error);
        onSingleUploadSuccess({
          id: tempId,
          courseName: "Error",
          sessionName: file.name,
          status: "Failed",
          uploadDate: new Date().toISOString().split("T")[0],
          content: "",
        });
      }
    });

    await Promise.all(promises);

    onUploadComplete(files.length, completedCount);
    
    form.reset({ transcriptFiles: undefined });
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
