# Bench & Bolt — Project Specification

## Customer and Problem
Maya Chen is the fictional owner of Bench & Bolt, a bicycle repair shop. The shop needs a reliable way to record repair inquiries, track decisions and communicate next steps to riders.

## Project Scope
The proposed scope is Scope A: Staff Intake.
A coordinator manages repair inquiries using a local Python application with SQLite storage.

Scope B, which allows riders to submit their own inquiries, is deferred because it requires additional access controls and a public interface.

Booking, payments, messaging and inventory are outside the current scope.

## User Stories

### Story 1: Take a Walk-In
As a coordinator, I want to record a repair inquiry so that the rider receives a ticket.

Acceptance criteria:
- Valid inquiries receive a unique numeric ID.
- New inquiries have a Pending review status.
- Invalid input does not create a ticket.

### Story 2: Pick Up After a Shift
As a coordinator, I want saved inquiries to remain available after restarting the application.

Acceptance criteria:
- Ticket information persists in SQLite.
- IDs, values and statuses remain unchanged after restart.
- Tickets appear in creation order.

### Story 3: Record a Decision
As a coordinator, I want to update repair statuses so that I can manage the repair workflow.

Acceptance criteria:
- Pending inquiries can be accepted or declined.
- Accepted repairs can be completed.
- Invalid transitions do not change saved records.
- Completed and declined tickets cannot be reopened.

### Story 4: Explain the Next Step
As a coordinator, I want a clear receipt so that riders understand the status of their repair inquiry.

Acceptance criteria:
- Receipt and queue statuses match.
- A preferred day is identified as a request, not an appointment.
- Acceptance does not guarantee a scheduled repair date.

## Data Validation
- Rider label must not be blank.
- Bike type must be city, road or other.
- Trimmed problem description must contain 1–240 characters.
- Preferred day is optional and limited to 40 characters after trimming.
- Only fictional rider labels should be used.

## Status Workflow
- Pending review -> Accepted -> Completed
- Pending review -> Declined
- Completed and Declined are terminal states.

## Bounded change

The coordinator may set or clear a Needs follow-up boolean while an inquiry is
Pending review. It is not a status and does not send a message. Once the inquiry
is Accepted or Declined, the saved flag remains visible and cannot be edited.

## Technical Requirements
- Python application for staff operations.
- SQLite for persistent storage.
- Automated tests using unittest.
- Static HTML and CSS website for project presentation.
- Interactive browser preview for trying the workflow on synthetic localStorage data.
- GitHub for issue tracking and code review.

## Testing
Automated tests cover:
- Input bounds and creation order.
- Invalid inquiry creation.
- Rejected status transitions.
- Restart persistence and handoff.
- Follow-up persistence and its read-only boundary after a decision.

All four existing tests passed on December 6, 2026.

## Customer Feedback
Simulated feedback identified possible confusion between a preferred repair day and a confirmed appointment.

Implemented improvements: "Preferred day (request only)" and the bounded
Needs follow-up flag.

Actual peer feedback, customer change requests and final customer acceptance are pending.

## Team Agreement
Team member names, final responsibilities, scope approval and finishing date remain pending confirmation.

## Definition of Done
- Agreed user stories are implemented.
- Automated tests pass.
- Individual contributions are documented through GitHub issues and pull requests.
- Teammates cross-review each other's changes.
- Real peer feedback is documented and retested.
- Customer change request and final acceptance are recorded.
- Project documentation and website are updated.
