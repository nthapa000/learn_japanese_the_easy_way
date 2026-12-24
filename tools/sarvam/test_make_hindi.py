import unittest

from make_hindi import spoken


class Spoken(unittest.TestCase):
    def test_notes_are_not_read_aloud(self):
        self.assertEqual(spoken("पसंद (な विशेषण)"), "पसंद")
        self.assertEqual(spoken("(एक) रखना"), "रखना")
        self.assertEqual(spoken("कितने; (कितने) साल"), "कितने; साल")

    def test_plain_lines_are_unchanged(self):
        self.assertEqual(spoken("क्या आप ठीक हैं?"), "क्या आप ठीक हैं?")


if __name__ == "__main__":
    unittest.main()
