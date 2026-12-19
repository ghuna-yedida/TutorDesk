# TutorDesk Data Model

Core entities include students, guardians, tutors, classes, enrolments, attendance records, fee obligations, payments, homework, submissions, examinations and results.

```mermaid
erDiagram
  GUARDIAN ||--o{ STUDENT : linked
  STUDENT ||--o{ ENROLLMENT : has
  CLASS ||--o{ ENROLLMENT : includes
  TUTOR ||--o{ CLASS : teaches
  STUDENT ||--o{ FEE_OBLIGATION : owes
  STUDENT ||--o{ PAYMENT : makes
  CLASS ||--o{ HOMEWORK : assigns
  STUDENT ||--o{ HOMEWORK_SUBMISSION : submits
  CLASS ||--o{ EXAMINATION : takes
  EXAMINATION ||--o{ RESULT : publishes
```
