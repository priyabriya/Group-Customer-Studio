"""Private, local repair desk. Run python desk.py --help for commands."""
import argparse
import sqlite3
from pathlib import Path

STEPS = {
    "Pending review": ("Accepted", "Declined"),
    "Accepted": ("Completed",),
    "Declined": (),
    "Completed": (),
}
NEXT = {
    "Pending review": "The shop will review your request. No appointment is confirmed. Check with the shop before bringing in your bicycle.",
    "Accepted": "The shop has accepted the repair. No appointment is confirmed; timing still needs to be arranged.",
    "Declined": "The shop has closed this inquiry without taking the job.",
    "Completed": "The repair is complete. This inquiry is closed.",
}


def connect(path):
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.execute("""CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY, rider TEXT NOT NULL, bike TEXT NOT NULL,
        problem TEXT NOT NULL, day TEXT NOT NULL, status TEXT NOT NULL,
        follow_up INTEGER NOT NULL DEFAULT 0)""")
    columns = {row["name"] for row in db.execute("PRAGMA table_info(inquiries)")}
    if "follow_up" not in columns:
        db.execute("ALTER TABLE inquiries ADD COLUMN follow_up INTEGER NOT NULL DEFAULT 0")
    db.commit()
    return db


def create(db, rider, bike, problem, day=""):
    rider, problem, day = rider.strip(), problem.strip(), day.strip()
    if not rider:
        raise ValueError("Rider label is required. Use a fictional name.")
    if bike not in ("city", "road", "other"):
        raise ValueError("Invalid bike type. Choose city, road or other.")
    if not problem:
        raise ValueError("Problem description is required.")
    if len(problem) > 240:
        raise ValueError("Problem description must not exceed 240 characters.")
    if len(day) > 40:
        raise ValueError("Preferred day must not exceed 40 characters.")
    with db:
        row = db.execute(
            "INSERT INTO inquiries VALUES(NULL, ?, ?, ?, ?, 'Pending review', 0)",
            (rider, bike, problem, day),
        )
    return row.lastrowid


def show(db, number):
    row = db.execute("SELECT * FROM inquiries WHERE id=?", (number,)).fetchone()
    if row is None:
        raise ValueError("Inquiry does not exist.")
    return row


def decide(db, number, status):
    with db:
        old = show(db, number)["status"]
        if status not in STEPS[old]:
            raise ValueError(f"Cannot move from {old} to {status}.")
        result = db.execute(
            "UPDATE inquiries SET status=? WHERE id=? AND status=?",
            (status, number, old),
        )
        if result.rowcount != 1:
            raise ValueError("This inquiry changed. Read it again before deciding.")


def set_follow_up(db, number, enabled):
    with db:
        row = show(db, number)
        if row["status"] != "Pending review":
            raise ValueError("Needs follow-up can only change while Pending review.")
        result = db.execute(
            "UPDATE inquiries SET follow_up=? WHERE id=? AND status='Pending review'",
            (int(enabled), number),
        )
        if result.rowcount != 1:
            raise ValueError("This inquiry changed. Read it again before updating.")


def receipt(row):
    follow_up = "yes" if row["follow_up"] else "no"
    return (
        f"BB-{row['id']:03} | {row['status']} | {row['rider']} | {row['bike']}\n"
        f"{row['problem']}\n"
        f"Preferred day (request only): {row['day'] or 'Unspecified'}\n"
        f"Needs follow-up: {follow_up}\n"
        f"{NEXT[row['status']]}"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", type=Path, default=Path.home() / ".bench-bolt.sqlite3")
    commands = parser.add_subparsers(dest="command", required=True)
    intake = commands.add_parser("add")
    for field in ("rider", "bike", "problem"):
        intake.add_argument(field)
    intake.add_argument("--day", default="")
    commands.add_parser("queue")
    commands.add_parser("show").add_argument("id", type=int)
    update = commands.add_parser("decide")
    update.add_argument("id", type=int)
    update.add_argument("status", choices=["Accepted", "Declined", "Completed"])
    follow_up = commands.add_parser("follow-up")
    follow_up.add_argument("id", type=int)
    follow_up.add_argument("value", choices=["on", "off"])
    args = parser.parse_args()
    db = connect(args.db)
    try:
        if args.command == "queue":
            rows = db.execute("SELECT * FROM inquiries ORDER BY id").fetchall()
            print("BENCH & BOLT - REPAIR QUEUE")
            print("=" * 40)
            print(f"Total inquiries: {len(rows)}")
            for status in STEPS:
                count = sum(row["status"] == status for row in rows)
                print(f"{status}: {count}")
            print("=" * 40)
            print("\n\n".join(map(receipt, rows)) or "The queue is empty.")
            return
        number = args.id if args.command in ("show", "decide", "follow-up") else None
        if args.command == "add":
            number = create(db, args.rider, args.bike, args.problem, args.day)
        elif args.command == "decide":
            decide(db, number, args.status)
        elif args.command == "follow-up":
            set_follow_up(db, number, args.value == "on")
        print(receipt(show(db, number)))
    except ValueError as err:
        parser.exit(1, f"{err}\n")
    finally:
        db.close()


if __name__ == "__main__":
    main()
