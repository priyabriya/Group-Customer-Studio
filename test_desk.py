import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class DeskTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.db = Path(folder.name) / "desk.sqlite3"

    def desk(self, *args, ok=True):
        result = subprocess.run([sys.executable, str(Path(__file__).with_name("desk.py")),
                                 "--db", str(self.db), *args], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0 if ok else 1, result.stderr)
        return result.stdout if ok else result.stderr

    def add(self):
        return self.desk("add", "Cedar", "city", "Brake rubs", "--day", "Friday")

    def queue_body(self):
        output = self.desk("queue")
        return output.split("=" * 40 + "\n", 2)[2]

    def test_restart_and_handoff(self):
        receipt = self.add()
        for value in ["BB-001", "Pending review", "Cedar", "city", "Brake rubs", "Friday"]:
            self.assertIn(value, receipt)
        self.assertEqual(receipt, self.queue_body())
        self.assertEqual(receipt, self.desk("show", "1"))
        for status in ["Accepted", "Completed"]:
            updated = self.desk("decide", "1", status)
            self.assertIn(status, updated)
            self.assertEqual(updated, self.queue_body())
        self.desk("decide", "1", "Declined", ok=False)
        self.assertEqual(updated, self.desk("show", "1"))

    def test_rejected_transitions(self):
        initial = self.add()
        self.desk("decide", "1", "Completed", ok=False)
        self.assertEqual(initial, self.queue_body())
        declined = self.desk("decide", "1", "Declined")
        self.desk("decide", "1", "Accepted", ok=False)
        self.assertEqual(declined, self.queue_body())

    def test_invalid_creates_nothing(self):
        for rider, bike, problem, day in [(" ", "city", "Rub", ""), ("A", "city", " ", ""),
                                          ("A", "road", "x"*241, ""), ("A", "cargo", "Rub", ""),
                                          ("A", "other", "Rub", "x"*41)]:
            self.desk("add", rider, bike, problem, "--day", day, ok=False)
        self.assertEqual(self.queue_body().strip(), "The queue is empty.")

    def test_bounds_and_order(self):
        self.desk("add", "Ash", "other", "x"*240, "--day", "x"*40)
        self.desk("add", "Oak", "road", "x")
        queue = self.desk("queue")
        self.assertLess(queue.index("BB-001"), queue.index("BB-002"))

    def test_follow_up_survives_restart_and_locks_after_decision(self):
        self.add()
        flagged = self.desk("follow-up", "1", "on")
        self.assertIn("Needs follow-up: yes", flagged)
        self.assertIn("Needs follow-up: yes", self.desk("queue"))
        self.desk("decide", "1", "Accepted")
        self.desk("follow-up", "1", "off", ok=False)
        self.assertIn("Needs follow-up: yes", self.desk("show", "1"))


if __name__ == "__main__":
    unittest.main()
