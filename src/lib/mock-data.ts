import type { Course, Transcript } from "./types";

export const mockTranscripts: Transcript[] = [
  {
    id: "t1",
    courseName: "Deep Computer Pondering",
    sessionName: "Session 1: The Ghost in the Machine",
    status: "Completed",
    uploadDate: "2024-05-20",
    content: `[0:01] Welcome to Introduction to Deep Computer Pondering. I am your professor, Dr. Cortex.
[0:05] Today, we will explore the fundamentals of artificial consciousness.
[0:10] The core concept is the 'ghost in the machine', a term coined by Gilbert Ryle. It refers to the mind-body dualism.
[0:20] Our first topic is the 'Qualia Problem'. Why do we experience things subjectively?
[0:28] For example, the redness of red. An AI can identify the wavelength of red light, but does it 'see' red like we do? This is a deep philosophical question.
[0:45] We will be using the 'Cognitron' framework for our examples. It's a theoretical model for a conscious AI.
[1:02] Please read chapter 1 of 'The Pondering Brain' for our next session. It covers the history of AI philosophy.`,
  },
  {
    id: "t2",
    courseName: "Deep Computer Pondering",
    sessionName: "Session 2: The Qualia Problem",
    status: "Completed",
    uploadDate: "2024-05-22",
    content: `[0:01] We continue our discussion on the Qualia Problem.
[0:08] A key thought experiment is 'Mary's Room', proposed by Frank Jackson.
[0:15] Mary is a brilliant scientist who knows everything there is to know about the science of color.
[0:22] However, she has been confined to a black-and-white room her entire life.
[0:30] If Mary is released and sees the color red for the first time, does she learn something new?
[0:40] If she does, it suggests that physical knowledge is incomplete, and that qualia are real, non-physical properties.
[0:55] This has significant implications for building a truly conscious AI.`,
  },
  {
    id: "t3",
    courseName: "Advanced Algorithmic Musings",
    sessionName: "Session 1: P vs NP",
    status: "Completed",
    uploadDate: "2024-05-21",
    content: `[0:01] Today's topic is one of the most famous unsolved problems in computer science: P versus NP.
[0:12] Informally, P is the set of problems that can be solved quickly by a computer.
[0:20] NP is the set of problems for which a given solution can be verified quickly.
[0:28] The question is, if we can verify a solution quickly, can we also find that solution quickly?
[0:35] In other words, does P equal NP?
[0:42] Most computer scientists believe that P does not equal NP, but it remains unproven.
[0:50] A proof would have massive implications for cryptography, optimization, and AI.`,
  },
];

export const mockCourses: Course[] = [
  {
    id: "c1",
    name: "Deep Computer Pondering",
    description:
      "An introductory course on the philosophical and technical aspects of AI consciousness.",
    sessions: [
      { id: "s1", name: "Session 1: The Ghost in the Machine", transcriptId: "t1" },
      { id: "s2", name: "Session 2: The Qualia Problem", transcriptId: "t2" },
      { id: "s3", name: "Session 3: The Cognitron Framework" },
    ],
  },
  {
    id: "c2",
    name: "Advanced Algorithmic Musings",
    description:
      "Exploring the theoretical limits and profound ideas in computer science.",
    sessions: [
      { id: "s4", name: "Session 1: P vs NP", transcriptId: "t3" },
      { id: "s5", name: "Session 2: The Halting Problem Revisited" },
    ],
  },
];
