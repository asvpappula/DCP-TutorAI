# Product Requirements Document: DCP TutorAI

---

## 1. Introduction

**DCP TutorAI** is an AI-powered learning assistant designed to provide students with instant, on-demand tutoring based on their course materials. The application allows course administrators to upload lecture or session transcripts, which an AI then uses to answer student questions in a conversational and context-aware manner. It aims to bridge the gap between classroom instruction and independent study by offering a scalable, accessible, and interactive academic support tool.

## 2. Vision & Goals

### 2.1. Product Vision

To enhance the educational experience by providing every student with a personalized, intelligent, and immediate resource for learning and clarifying course concepts, anytime and anywhere.

### 2.2. Key Objectives

*   **For Students:**
    *   **Improve Comprehension:** Offer clear, grounded explanations of complex topics from course transcripts.
    *   **Increase Accessibility:** Provide 24/7 academic support, removing the time constraints of traditional office hours.
    *   **Boost Engagement:** Create an interactive and user-friendly way for students to engage with course material.
*   **For Administrators/Instructors:**
    *   **Scalable Support:** Offer a supplementary tutoring resource that can serve an entire student body without a linear increase in human resources.
    *   **Ease of Management:** Provide a simple interface for creating courses and uploading relevant materials (transcripts).
    *   **Content Control:** Ensure the AI's knowledge base is restricted to the specific, instructor-provided course content.

## 3. User Personas

### 3.1. Alex (The Student)

*   **Profile:** A second-year university student juggling multiple challenging courses.
*   **Goals:**
    *   To quickly clarify concepts he doesn't fully grasp from lectures.
    *   To get help with homework questions when studying late at night.
    *   To prepare for exams by reviewing key topics from his courses.
*   **Frustrations:**
    *   Tutor availability is limited and often conflicts with his schedule.
    *   Searching online yields generic answers that aren't specific to his course's curriculum.
    *   Re-watching entire lecture recordings to find a specific 5-minute explanation is time-consuming.

### 3.2. Dr. Anya Sharma (The Administrator/Instructor)

*   **Profile:** A university professor who teaches large introductory courses.
*   **Goals:**
    *   To provide her students with more personalized support than she can offer alone.
    *   To ensure students are getting accurate information that aligns with her teaching.
    *   To reduce the volume of repetitive clarification questions during office hours.
*   **Frustrations:**
    *   Her office hours are always packed, and she can't get to every student.
    *   Students often rely on unreliable external sources for help.
    *   She has a wealth of material (lecture transcripts, notes) but no easy way to make it interactively searchable for students.

## 4. Features & Functionality

### 4.1. Student-Facing Features (Chat Application)

*   **P1 - Course Selection:** Students must be able to select the course they want to ask questions about from a dropdown menu.
*   **P1 - Conversational Interface:** A clean, intuitive chat interface for students to ask questions.
*   **P1 - AI-Powered Answers:** The AI assistant will provide answers to student questions.
    *   **Grounding:** Answers must be grounded in the transcript content provided for the selected course.
    *   **Citations:** Answers should include clickable citations (e.g., `[mm:ss]`) that reference the specific point in the transcript.
    *   **Clarity:** The AI should explain concepts clearly and conversationally, acting as a helpful tutor rather than just a search engine.
*   **P1 - Message History:** The chat history for the current session is visible in the UI.

### 4.2. Administrator-Facing Features (Admin Dashboard)

*   **P1 - Course Management:**
    *   **Create Course:** Admins can create new courses with a name and description.
    *   **Delete Course:** Admins can delete existing courses with a confirmation step.
*   **P1 - Session Management:**
    *   **Add Session:** Within a course, admins can add named sessions (e.g., "Week 1: Introduction").
*   **P1 - Transcript Management:**
    *   **Upload Transcript:** Admins can upload a transcript file (`.txt`, `.vtt`) for a specific session.
    *   **View Status:** Admins can see the status of all uploaded transcripts (e.g., "Completed").
*   **P2 - Data Persistence & Management:**
    *   **Local Storage:** All course and transcript data is saved in the browser's local storage.
    *   **Clear Data:** A button allows admins to clear all locally stored data to start fresh.

## 5. Technical Architecture

### 5.1. Frontend

*   **Framework:** **Next.js 14** using the App Router for server-centric routing and rendering.
*   **Language:** **TypeScript** for type safety and improved developer experience.
*   **UI Library:** **React** for building the component-based user interface.
*   **Component Toolkit:** **ShadCN/UI** provides a set of pre-built, accessible, and themeable components (e.g., Cards, Dialogs, Buttons).
*   **Styling:** **Tailwind CSS** for utility-first styling, customized via `globals.css` to match the application's theme.
*   **State Management:** Primarily handled by React hooks (`useState`, `useEffect`) for component-level state. Application-wide data (courses, transcripts) is managed via a simple persistence layer in `src/lib/data.ts` that uses the browser's **Local Storage**.
*   **Key Interfaces:**
    *   **Chat Page (`/`):** The primary student-facing interface for interacting with the AI tutor.
    *   **Admin Dashboard (`/admin`):** A protected area for managing course content, including a status dashboard and course management pages.

### 5.2. Backend & AI

*   **AI Orchestration:** **Genkit**, a Google framework for building production-ready AI applications. It defines and manages the AI "flows."
*   **Core AI Flows (`src/ai/flows`):**
    *   `generateGroundedAnswer`: This flow is the core of the tutoring functionality. It takes a user's question and the relevant course transcript, then prompts a Large Language Model (LLM) to generate a conversational, helpful answer that is grounded in the provided text and includes citations.
    *   `processNewTranscripts`: This flow is currently a placeholder. In a future iteration, it would handle the heavy lifting of preparing transcripts for querying, such as chunking text into smaller segments, generating embeddings, and storing them in a vector database for efficient retrieval.
*   **Data Storage:** All course, session, and transcript data is currently stored in the user's **browser local storage**. This is simple and effective for a prototype but is not suitable for a production application with multiple users.
*   **Deployment:** The project includes a `apphosting.yaml` file, making it ready for deployment on **Firebase App Hosting**.

## 6. Non-Functional Requirements

*   **Usability:** The interface for both students and admins must be simple, intuitive, and require minimal instruction.
*   **Performance:** The chatbot should provide responses in a timely manner to maintain a conversational flow.
*   **Browser Compatibility:** The application must function correctly on the latest versions of major web browsers (Chrome, Firefox, Safari, Edge).
*   **Responsiveness:** The UI must be fully responsive and usable on both desktop and mobile devices.

## 7. Future Scope (Potential Enhancements)

*   **Cloud Data Persistence:** Integrate with a cloud database (e.g., **Firebase Firestore**, **Supabase**) to store user and course data, allowing for a consistent experience across devices.
*   **User Authentication:** Implement distinct student and admin user accounts to secure the admin dashboard and personalize the student experience.
*   **Advanced AI Capabilities:**
    *   **Summarization:** Add a feature for the AI to summarize entire sessions or key topics.
    *   **Quiz Generation:** Allow the AI to generate practice questions based on the course material.
*   **Analytics Dashboard:** Provide instructors with anonymized insights into which topics students are asking about most frequently, highlighting areas of common confusion.
*   **Multi-modal Input:** Allow students to upload images (e.g., a photo of a problem) as part of their questions.
