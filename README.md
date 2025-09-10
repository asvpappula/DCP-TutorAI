# DCP TutorAI: AI-Powered Learning Assistant

DCP TutorAI is an intelligent, AI-powered learning assistant designed to provide students with instant, on-demand tutoring based on their course materials. The application allows administrators to upload lecture or session transcripts, which an AI then uses to answer student questions in a conversational and context-aware manner.

## Key Features

-   **For Students (Chat Interface):**
    -   Select a course to study.
    -   Ask questions in a natural, conversational way.
    -   Receive AI-generated answers that are grounded in the provided course transcripts.
    -   View citations that link back to the source material.

-   **For Administrators (Admin Dashboard):**
    -   Create and manage courses and their descriptions.
    -   Add sessions (e.g., lectures, weekly topics) to each course.
    -   **Smart Upload:** Upload multiple transcript files (`.txt`, `.vtt`) at once. The AI automatically analyzes the content, assigns it to the correct course (or creates a new one if needed), and generates a descriptive session name.
    -   Monitor the processing status of all uploaded transcripts.
    -   Clear all transcript data without deleting the course structure.

## How It Works

### Student Workflow

1.  **Select a Course:** The student chooses a course from the dropdown on the main chat page.
2.  **Ask a Question:** The student types a question about the course material into the chat box.
3.  **Get an Answer:** The application sends the question and the relevant course transcripts to an AI flow. The AI generates a helpful, conversational answer based *only* on the provided material.
4.  **Review:** The student receives the answer in the chat interface, complete with citations for further review.

### Administrator Workflow

1.  **Manage Courses:** An admin can create new courses with names and descriptions.
2.  **Smart Upload:** The admin uses the "Smart Upload" feature to upload one or more transcript files.
3.  **AI Organization:** For each file, the AI:
    -   Reads the content to understand the topic.
    -   Decides if it belongs to an existing course or if a new course should be created.
    -   Generates a clean, descriptive name for the session.
4.  **Monitor:** The admin can view the status of all uploads in the dashboard.

## Technical Architecture

This application is a modern web application built with a focus on a great user experience and a scalable AI backend.

### Frontend

-   **Framework:** **Next.js 14** (App Router)
-   **Language:** **TypeScript**
-   **UI Library:** **React** with **ShadCN/UI** components
-   **Styling:** **Tailwind CSS**
-   **Local Data:** In this version, all course and transcript data is persisted in the browser's **Local Storage**, making it easy to run and test without a database.

### Backend & AI

-   **AI Orchestration:** **Genkit** is used to define and manage the AI flows that power the application.
-   **Core AI Flows:**
    -   `generateGroundedAnswer`: Takes a student's question and a transcript to generate a helpful, grounded answer.
    -   `classifyAndNameTranscript`: The "smart" part of the upload feature. It classifies transcripts, decides on course placement, and creates session names automatically.

## Getting Started

To run the application locally:

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Run the Development Server:**
    ```bash
    npm run dev
    ```

3.  **Open the App:**
    -   The main student-facing chat interface is at `http://localhost:3000`.
    -   The admin dashboard is at `http://localhost:3000/admin`.
