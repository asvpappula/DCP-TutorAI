# DCP TutorAI: AI-Powered Learning Assistant

DCP TutorAI is an intelligent, AI-powered learning assistant designed to provide students with instant, on-demand tutoring based on their course materials. The application allows administrators to upload lecture or session transcripts, which an AI then uses to answer student questions in a conversational and context-aware manner.

## Key Features

-   **For Students (Chat Interface):**
    -   Select a course to study.
    -   Ask questions in a natural, conversational way.
    -   Receive AI-generated answers that are grounded in the provided course transcripts.

-   **For Administrators (Admin Dashboard):**
    -   Create and manage courses and their descriptions.
    -   **Smart Upload:** Upload multiple transcript files (`.txt`, `.vtt`) at once. The AI automatically analyzes the content, assigns it to the correct course (or creates a new one if needed), and generates a descriptive session name.
    -   Monitor the processing status of all uploaded transcripts.
    -   Clear all transcript data without deleting the course structure.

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

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or later recommended)
-   [npm](https://www.npmjs.com/) or a compatible package manager
-   A Gemini API Key. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Setup

1.  **Clone the Repository:**
    ```bash
    git clone <your-repository-url>
    cd <repository-directory>
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Set Up Environment Variables:**
    -   Rename the `.env.example` file to `.env`.
    -   Open the new `.env` file and add your Gemini API Key:
        ```env
        GEMINI_API_KEY="YOUR_API_KEY"
        ```

4.  **Run the Development Server:**
    ```bash
    npm run dev
    ```

5.  **Open the App:**
    -   The main student-facing chat interface is at `http://localhost:3000`.
    -   The admin dashboard is at `http://localhost:3000/admin`.
