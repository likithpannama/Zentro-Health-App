## 2026-08-15 - [CRITICAL] Prevent Information Leakage in API Error Responses
**Vulnerability:** Raw error messages (`error.message`) were being sent directly to the client in Express 500 error responses across the backend (`server.ts`).
**Learning:** This is a recurring anti-pattern in the codebase that can expose sensitive information such as database query structures, file paths, or third-party API details to end-users.
**Prevention:** Always use generic error messages (e.g., "An internal server error occurred") in API responses when handling internal exceptions. Log the full error on the server side (e.g., `console.error`) for debugging purposes instead of sending it to the client.
