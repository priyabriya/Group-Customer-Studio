import unittest
import subprocess
import sys
import tempfile
from pathlib import Path


class QueueTest(unittest.TestCase):

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.db = Path(self.temp.name) / "test.sqlite"

    def run_desk(self, *args):
        return subprocess.check_output(
            [sys.executable, "desk.py", "--db", str(self.db), *args],
            text=True
        )

    def test_empty_queue(self):
        output = self.run_desk("queue")
        self.assertIn("Total inquiries: 0", output)
        self.assertIn("The queue is empty.", output)

    def test_queue_summary(self):
        self.run_desk("add", "Rider A", "road", "Flat tire")
        self.run_desk("add", "Rider B", "city", "Broken chain")
        self.run_desk("decide", "1", "Accepted")

        output = self.run_desk("queue")

        self.assertIn("Total inquiries: 2", output)
        self.assertIn("Pending review: 1", output)
        self.assertIn("Accepted: 1", output)
        self.assertIn("Declined: 0", output)
        self.assertIn("Completed: 0", output)
        self.assertLess(output.index("BB-001"), output.index("BB-002"))

    def test_closed_ticket_summary(self):
        self.run_desk("add", "Rider A", "road", "Flat tire")
        self.run_desk("add", "Rider B", "city", "Broken chain")
        self.run_desk("decide", "1", "Accepted")
        self.run_desk("decide", "1", "Completed")
        self.run_desk("decide", "2", "Declined")

        output = self.run_desk("queue")

        self.assertIn("Completed: 1", output)
        self.assertIn("Declined: 1", output)
        self.assertIn("Pending review: 0", output)


if __name__ == "__main__":
    unittest.main()
