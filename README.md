# LearningMachina — Learning Hub

Backend API and web frontend for the LearningMachina platform.
Receives student questions, forwards them to an LLM, stores the Q&A exchange in PostgreSQL, and returns the answer.

## About

Learning Hub is the core service of the LearningMachina educational platform. It provides an AI-powered question-and-answer experience for students through two channels:

- **Web chat** — a browser-based interface where students type questions and receive streamed answers in real time.
- **Voice** — a companion [voice](https://github.com/LearningMachina/voice) app that converts speech to text, sends it to Learning Hub, and speaks the response back.

Both channels hit the same REST API, so the backend is completely client-agnostic.

## Further Reading

See [ARCHITECTURE.md](ARCHITECTURE.md) for the system design, API reference, database schema, and configuration details.
