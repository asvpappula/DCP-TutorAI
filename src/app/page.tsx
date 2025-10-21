
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bot, User, Send, Book, AlertCircle } from "lucide-react";
import { ChatMessage } from "@/components/chat/chat-message";
import { generateGroundedAnswer } from "@/ai/flows/generate-grounded-answers";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCollection, useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { Course, Transcript, WithId } from "@/lib/types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const { user } = useUser();
  const firestore = useFirestore();

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am the DCP TutorAI. Please select a course to begin.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const coursesQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, "courses") : null),
    [firestore]
  );
  const { data: courses } = useCollection<Course>(coursesQuery);

  const transcriptsQuery = useMemoFirebase(
    () =>
      firestore && selectedCourseId
        ? query(
            collection(firestore, "transcripts"),
            where("courseId", "==", selectedCourseId)
          )
        : null,
    [firestore, selectedCourseId]
  );
  const { data: transcripts } = useCollection<Transcript>(transcriptsQuery);


  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector(
        "div[data-radix-scroll-area-viewport]"
      );
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const courseTranscript =
    transcripts?.map((t) => t.content).join("\n\n---\n\n") ?? "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !selectedCourseId) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      if (!courseTranscript) {
        throw new Error("No transcript available for this course.");
      }

      const response = await generateGroundedAnswer({
        question: input,
        transcript: courseTranscript,
      });

      const assistantMessage: Message = {
        role: "assistant",
        content: response.answer,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error generating answer:", error);
      const errorMessage: Message = {
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto h-full p-4 md:p-6">
      <Card className="flex h-full flex-col shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-headline text-2xl">
              Ask a Question
            </CardTitle>
            <div className="w-64">
              <Select
                value={selectedCourseId ?? undefined}
                onValueChange={(val) => {
                  setSelectedCourseId(val);
                  setMessages([
                    {
                      role: "assistant",
                      content: `Switched to ${
                        courses?.find((c) => c.id === val)?.name
                      }. How can I help you?`,
                    },
                  ]);
                }}
              >
                <SelectTrigger>
                  <Book className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Select a course..." />
                </SelectTrigger>
                <SelectContent>
                  {courses?.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-4 ${
                    message.role === "user" ? "justify-end" : ""
                  }`}
                >
                  {message.role === "assistant" && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <Bot size={20} />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <ChatMessage
                      content={message.content}
                      transcript={courseTranscript}
                    />
                  </div>
                  {message.role === "user" && (
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <User size={20} />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex items-start gap-4">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      <Bot size={20} />
                    </AvatarFallback>
                  </Avatar>
                  <div className="rounded-lg bg-muted p-3">
                    <div className="flex items-center space-x-2">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-foreground [animation-delay:-0.3s]"></span>
                      <span className="h-2 w-2 animate-pulse rounded-full bg-foreground [animation-delay:-0.15s]"></span>
                      <span className="h-2 w-2 animate-pulse rounded-full bg-foreground"></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="pt-6">
          <form
            onSubmit={handleSubmit}
            className="flex w-full items-center space-x-2"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                !selectedCourseId
                  ? "Please select a course to start chatting."
                  : "Type your question about the course material..."
              }
              className="min-h-0 flex-1 resize-none"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={isLoading || !selectedCourseId}
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || !input.trim() || !selectedCourseId}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
