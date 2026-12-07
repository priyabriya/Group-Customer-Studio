# Bench & Bolt — Final Demonstration

## Project overview

Bench & Bolt is a fictional bicycle repair desk that
allows staff to record and manage repair inquiries.

The application includes a Python and SQLite workflow
and an interactive browser preview using localStorage.

## Live application

https://priyabriya.github.io/Group-Customer-Studio/app.html

## Demonstration steps

1. Open the interactive repair desk.
2. Create an inquiry using a fictional rider label.
3. Select a bicycle type and describe the repair problem.
4. Enter a preferred repair day.
5. Confirm the inquiry starts as Pending review.
6. Set and clear the Needs follow-up flag.
7. Accept the repair inquiry.
8. Check that the follow-up flag can no longer be edited.
9. Complete the repair.
10. Refresh the page to check browser persistence.

## Business rules

- A repair inquiry is not a confirmed appointment.
- Required information must be provided.
- Invalid status transitions are prevented.
- Follow-up flags can only be edited during Pending review.
- Browser records use localStorage.
- The Python application uses SQLite.

## Automated verification

Run:

    python3 -m pytest -q

Baseline revision: 75e1c3d
Recorded result: 17 tests passed in 1.82 seconds.

## Final implementation decisions

The follow-up flag was initially deferred but was
subsequently implemented in commit 9e2655a.

The interactive browser application was added in
commit 75e1c3d.

## Collaboration evidence

Customer acceptance pull request:
https://github.com/priyabriya/Group-Customer-Studio/pull/13

Receipt improvements:
https://github.com/priyabriya/Group-Customer-Studio/pull/10

Browser implementation:
https://github.com/priyabriya/Group-Customer-Studio/commit/75e1c3d

Follow-up implementation:
https://github.com/priyabriya/Group-Customer-Studio/commit/9e2655a

## Verification limitations

Simulated customer feedback is separate from real peer
usability testing. Independent peer testing and retesting
must be supported by actual participant evidence.
