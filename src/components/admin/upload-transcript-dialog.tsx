"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { processNewTranscripts } from "@/ai/flows/process-new-transcripts";
import type { Session } from "@/lib/types";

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

type UploadTranscriptDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: Session;
  courseName: string;
  onUploadComplete: (sessionId: string, transcriptId: string, transcriptContent: string) => void;
};

export function UploadTranscriptDialog({
  open,
  onOpenChange,
  session,
  courseName,
  onUploadComplete,
}: UploadTranscriptDialogProps) {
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
      const result = await processNewTranscripts({
        transcript: transcriptContent,
        courseName: courseName,
        sessionName: session.name,
      });

      if (result.success) {
        toast({
          title: "Upload Successful",
          description: "Transcript has been saved.",
        });
        const transcriptId = `t${Date.now()}`;
        onUploadComplete(session.id, transcriptId, transcriptContent);
      } else {
        throw new Error(result.message || "Processing failed.");
      }
      onOpenChange(false);
      form.reset();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">Upload Transcript</DialogTitle>
          <DialogDescription>For session: {session.name}</DialogDescription>
        </DialogHeader>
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
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isUploading}>
                {isUploading ? "Uploading..." : "Upload & Process"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
