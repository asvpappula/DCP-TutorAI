"use client";

import React from "react";
import { CitationPopover } from "./citation-popover";

interface ChatMessageProps {
  content: string;
  transcript: string;
}

export function ChatMessage({ content, transcript }: ChatMessageProps) {
  const citationRegex = /\[(\d+:\d{2})\]/g;
  const parts = content.split(citationRegex);

  return (
    <p className="leading-relaxed text-inherit">
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          // This part is a timestamp
          const lines = transcript.split("\n");
          const relevantLine =
            lines.find((line) => line.startsWith(`[${part}]`)) ||
            "Citation context not found.";
          const context = relevantLine
            .replace(/\[\d+:\d{2}\]/, "")
            .trim();
          return (
            <CitationPopover
              key={index}
              timestamp={part}
              context={context}
            />
          );
        }
        return part.split("\n").map((line, i, arr) => (
          <span key={`${index}-${i}`}>
            {line}
            {i < arr.length - 1 && <br />}
          </span>
        ));
      })}
    </p>
  );
}
