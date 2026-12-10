# Bench & Bolt repair desk

The public GitHub Pages preview is a static presentation. The working staff
workflow is the local desk.py command-line application backed by SQLite.

https://priyabriya.github.io/Group-Customer-Studio/record.html

https://priyabriya.github.io/Group-Customer-Studio/admin.html

https://priyabriya.github.io/Group-Customer-Studio/app.html

## Reproducible setup

Use Python 3.10 or later. From this directory, run:

    py --version
    py -m unittest -v
    py desk.py --help
    py desk.py --db bench-bolt.sqlite3 add Cedar city "Brake rubs" --day Friday
    py desk.py --db bench-bolt.sqlite3 follow-up 1 on
    py desk.py --db bench-bolt.sqlite3 queue
    py desk.py --db bench-bolt.sqlite3 decide 1 Accepted
    py desk.py --db bench-bolt.sqlite3 decide 1 Completed

The database file is local and synthetic. Delete bench-bolt.sqlite3 when you
want a clean run. Needs follow-up is a boolean flag that can be changed only
while an inquiry is Pending review. Its saved value remains visible after a
decision.

The full test suite includes restart persistence, invalid input, rejected
transitions, queue and receipt agreement, and the follow-up flag boundary.

## What we worked on

### Priya
- Created the initial customer kit, desk.py workflow, tests, documentation, static service board, and project record.
- Added the GitHub Pages deployment workflow.
- Added workflow evidence, follow-up flag behavior, checks, and customer-facing documentation.
- Built the interactive browser repair desk with local ticket storage and status controls.
- Removed the “On the bench” build-note card.
- Added the customer portal login, private coordinator workspace, ticket ownership, and admin status controls.
- Added customer account registration, duplicate-username checks, and the 12-character password requirement.

### Riya
- Created the initial customer kit, desk.py workflow, tests, documentation, static service board, and project record.
- Added the GitHub Pages deployment workflow.
- Added workflow evidence, follow-up flag behavior, checks, and customer-facing documentation.
- Built the interactive browser repair desk with local ticket storage and status controls.
- Removed the “On the bench” build-note card.
- Added the customer portal login, private coordinator workspace, ticket ownership, and admin status controls.
- Added customer account registration, duplicate-username checks, and the 12-character password requirement.

## GitHub Pages

The Pages workflow publishes the static index.html, app.html, admin.html, and record.html files.
It cannot run Python or SQLite. Use the local commands above for the stored
workflow. Open app.html for the customer portal: a customer must create an
account with a 12-character minimum password, then sign in before the New
Ticket form unlocks. Duplicate usernames are rejected, and customers only see
their own requests. Open
admin.html for the private coordinator view. This static prototype uses
admin/admin for the coordinator login; the browser-only login is a demo gate,
not production authentication. The shared ticket store uses localStorage so a
reviewer can create tickets, change allowed statuses, and test the follow-up
flag without a server.

## Customer kit

Keep AGENTS.md, the selected scenario, and CUSTOMER-NOTES.md together as the
shared fictional customer record. Real peer review is recorded separately from
simulated customer feedback.

