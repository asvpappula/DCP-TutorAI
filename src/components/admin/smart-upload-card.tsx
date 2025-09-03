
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
  transcriptFile: z
    .any()
    .refine((files) => files?.length == 1, "Transcript file is required.")
    .refine(
      (files) => files?.[0]?.size <= MAX_FILE_SIZE,
      `Max file size is 5MB.`
    )
    .refine(
      (files) => ACCEPTED_FILE_TYPES.includes(files?.[0]?.type),
      ".txt and .vtt files are accepted."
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
};

export function SmartUploadCard({
  courses,
  onUploadComplete,
}: SmartUploadCardProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true);
    const file = values.transcriptFile[0];
    const transcriptContent = await file.text();

    try {
      if (courses.length === 0) {
        throw new Error("Please create at least one course before uploading.");
      }

      const result = await classifyAndNameTranscript({
        transcript: transcriptContent,
        courses: courses.map(({ id, name, description }) => ({ id, name, description })),
      });

      if (result.courseId && result.sessionName) {
        toast({
          title: "Classification Successful",
          description: `Transcript assigned to course and session named "${result.sessionName}".`,
        });
        const transcriptId = `t${Date.now()}`;
        onUploadComplete(
          result.courseId,
          result.sessionName,
          transcriptId,
          transcriptContent
        );
      } else {
        throw new Error("AI could not classify the transcript.");
      }
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description:
          error instanceof Error
            ? error.message
            : "An unknown error occurred.",
      });
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
            <Lightbulb className="text-accent h-6 w-6" />
            <CardTitle className="font-headline">Smart Upload</CardTitle>
        </div>
        <CardDescription>
          Drop a transcript file here. The AI will automatically classify it
          into the correct course and create a new session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="transcriptFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transcript File (.txt, .vtt)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept=".txt,.vtt"
                      onChange={(e) => field.onChange(e.target.files)}
                      disabled={isUploading || courses.length === 0}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isUploading || courses.length === 0}>
                <UploadCloud className="mr-2 h-4 w-4" />
              {isUploading ? "Analyzing & Uploading..." : "Upload & Auto-Organize"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
