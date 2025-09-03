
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
import type { Course } from "@/lib/types";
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
};

export function SmartUploadCard({
  courses,
  onUploadComplete,
  onNewCourseAndUploadComplete,
}: SmartUploadCardProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true);
    const files = Array.from(values.transcriptFiles as FileList);
    let successCount = 0;
    let errorCount = 0;

    toast({
        title: "Starting Upload...",
        description: `Uploading and processing ${files.length} files.`,
    });


    for (const file of files) {
        try {
            const transcriptContent = await file.text();
            const result = await classifyAndNameTranscript({
                transcript: transcriptContent,
                courses: courses.map(({ id, name, description }) => ({ id, name, description })),
            });
    
            const transcriptId = `t${Date.now()}-${Math.random()}`;
    
            if (result.courseId) {
                onUploadComplete(
                    result.courseId,
                    result.sessionName,
                    transcriptId,
                    transcriptContent
                );
            } else if (result.newCourseName && result.newCourseDescription) {
                const newCourse = {
                    name: result.newCourseName,
                    description: result.newCourseDescription
                };
                onNewCourseAndUploadComplete(
                    newCourse,
                    result.sessionName,
                    transcriptId,
                    transcriptContent
                )
            } else {
                throw new Error("AI could not classify the transcript or suggest a new course.");
            }
            successCount++;
        } catch (error) {
            console.error(`Failed to process file ${file.name}:`, error)
            errorCount++;
        }
    }


    toast({
        title: "Upload Complete",
        description: `${successCount} files processed successfully, ${errorCount} files failed.`,
        variant: errorCount > 0 ? "destructive" : "default",
    });

    form.reset();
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
