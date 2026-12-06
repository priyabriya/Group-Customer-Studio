import unittest
from desk import connect, create, show, decide, receipt


class ReceiptTest(unittest.TestCase):

    def setUp(self):
        self.db = connect(":memory:")

    def tearDown(self):
        self.db.close()

    def test_missing_rider(self):
        with self.assertRaisesRegex(ValueError, "Rider label is required"):
            create(self.db, "", "road", "Flat tire")

    def test_invalid_bike(self):
        with self.assertRaisesRegex(ValueError, "Invalid bike type"):
            create(self.db, "Rider A", "truck", "Flat tire")

    def test_missing_problem(self):
        with self.assertRaisesRegex(ValueError, "Problem description is required"):
            create(self.db, "Rider A", "road", "")

    def test_long_problem(self):
        with self.assertRaisesRegex(ValueError, "240 characters"):
            create(self.db, "Rider A", "road", "x" * 241)

    def test_long_preferred_day(self):
        with self.assertRaisesRegex(ValueError, "40 characters"):
            create(self.db, "Rider A", "road", "Flat tire", "x" * 41)

    def test_preferred_day_receipt(self):
        number = create(self.db, "Rider A", "road", "Flat tire", "Friday")
        result = receipt(show(self.db, number))
        self.assertIn("Preferred day (request only): Friday", result)
        self.assertIn("No appointment is confirmed", result)

    def test_accepted_receipt(self):
        number = create(self.db, "Rider A", "road", "Flat tire", "Friday")
        decide(self.db, number, "Accepted")
        result = receipt(show(self.db, number))
        self.assertIn("Accepted", result)
        self.assertIn("No appointment is confirmed", result)


if __name__ == "__main__":
    unittest.main()
