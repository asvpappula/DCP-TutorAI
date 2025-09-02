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

## 4. Application & Data Flow

This section describes the primary user workflows and how data moves through the application.

### 4.1. Admin Workflow (Content Management)

The administrator is responsible for creating and managing the educational content that the AI tutor will use.

1.  **Navigate to Admin:** The admin accesses the `/admin` section.
2.  **Course Management (`/admin/courses`):**
    *   The admin creates a new course by providing a name and description.
    *   The new course is saved to the browser's local storage.
3.  **Session Management:**
    *   Within a course, the admin adds a named session (e.g., "Week 1: Introduction to Calculus").
    *   The session is added to the corresponding course object in local storage.
4.  **Transcript Upload:**
    *   The admin selects a session and uploads a `.txt` or `.vtt` transcript file.
    *   The file content is read by the browser.
    *   A call is made to the `processNewTranscripts` AI flow.
        *   *(Note: This flow is currently a placeholder but simulates a backend process).*
    *   Upon successful "processing," the transcript content and metadata are saved to local storage.
    *   The session is updated with the new transcript's ID.
5.  **Data Management (`/admin`):**
    *   The admin can view the status of all uploaded transcripts.
    *   The admin can use the "Clear All Data" button to wipe all courses and transcripts from local storage.

### 4.2. Student Workflow (AI Tutoring)

The student interacts with the AI tutor to get answers to their questions about a specific course.

1.  **Navigate to Chat:** The student accesses the main chat page (`/`).
2.  **Load Courses:** The application reads all available course data from local storage.
3.  **Course Selection:**
    *   The student selects a course from a dropdown menu.
    *   The application identifies the selected course.
4.  **Transcript Retrieval:**
    *   The application gathers all transcripts associated with the sessions of the selected course.
    *   The content of these transcripts is concatenated into a single text block to be used as context for the AI.
5.  **Ask Question:**
    *   The student types a question into the chat input and submits it.
6.  **Generate Answer:**
    *   The student's question and the retrieved course transcript are sent as input to the `generateGroundedAnswer` AI flow.
    *   The Genkit flow sends a structured prompt to the LLM (e.g., Gemini).
    *   The LLM generates a conversational answer, grounded in the provided transcript and including `[mm:ss]` citations.
7.  **Display Answer:**
    *   The AI-generated answer is returned to the frontend.
    *   The answer is displayed in the chat interface. Citations are rendered as interactive popovers that show the relevant transcript snippet.

## 5. Technical Architecture

### 5.1. Frontend

*   **Framework:** **Next.js 14** using the App Router for server-centric routing and rendering.
*   **Language:** **TypeScript** for type safety and improved developer experience.
*   **UI Library:** **React** for building the component-based user interface.
*   **Component Toolkit:** **ShadCN/UI** provides a set of pre-built, accessible, and themeable components (e.g., Cards, Dialogs, Buttons).
*   **Styling:** **Tailwind CSS** for utility-first styling, customized via `globals.css` to match the application's theme.
*   **State Management:** Primarily handled by React hooks (`useState`, `useEffect`) for component-level state. Application-wide data (courses, transcripts) is managed via a simple persistence layer in `src/lib/data.ts` that uses the browser's **Local Storage**.

### 5.2. Backend & AI

*   **AI Orchestration:** **Genkit**, a Google framework for building production-ready AI applications. It defines and manages the AI "flows."
*   **Core AI Flows (`src/ai/flows`):**
    *   `generateGroundedAnswer`: This is the core of the tutoring functionality. It takes a user's question and the relevant course transcript, then prompts an LLM to generate a conversational, helpful answer that is grounded in the provided text and includes citations.
    *   `processNewTranscripts`: This flow is currently a placeholder. In a future iteration, it would handle the heavy lifting of preparing transcripts for querying, such as chunking text into smaller segments, generating embeddings, and storing them in a vector database for efficient retrieval.
*   **Data Storage:** All course, session, and transcript data is currently stored in the user's **browser local storage**. This is simple and effective for a prototype but is not suitable for a production application with multiple users.
*   **Deployment:** The project includes a `apphosting.yaml` file, making it ready for deployment on **Firebase App Hosting**.

## 6. Non-Functional Requirements

*   **Usability:** The interface for both students and admins must be simple, intuitive, and require minimal instruction.
*   **Performance:** The chatbot should provide responses in a timely manner to maintain a conversational flow.
*   **Browser Compatibility:** The application must function correctly on the latest versions of major web browsers (Chrome, Firefox, Safari, Edge).
*   **Responsiveness:** The UI must be fully responsive and usable on both desktop and mobile devices.

## 7. Future Scope (Potential Enhancements)

*   **Cloud Data Persistence:** Integrate with a cloud database (e.g., **Firebase Firestore**, **Supabase**) to store user and course data, allowing for a consistent experience across devices and users.
*   **User Authentication:** Implement distinct student and admin user accounts to secure the admin dashboard and personalize the student experience.
*   **Advanced AI Capabilities:**
    *   **Vector Database Integration:** Replace the placeholder `processNewTranscripts` flow with a robust implementation that chunks transcripts, generates embeddings, and stores them in a vector database (like Pinecone or Cloud SQL with pgvector). This will allow for more efficient and accurate retrieval of relevant context for the AI, especially for very large transcripts.
    *   **Summarization:** Add a feature for the AI to summarize entire sessions or key topics.
    *   **Quiz Generation:** Allow the AI to generate practice questions based on the course material.
*   **Analytics Dashboard:** Provide instructors with anonymized insights into which topics students are asking about most frequently, highlighting areas of common confusion.
*   **Multi-modal Input:** Allow students to upload images (e.g., a photo of a diagram or a math problem) as part of their questions.
