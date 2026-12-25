"""Cost-free smoke and validation tests for the deployed TripMate API."""

import json
import os
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen


BASE_URL = os.getenv(
    "RENDER_BASE_URL",
    "https://multi-agent-system-with-mcp-guardrails.onrender.com",
).rstrip("/")


class RenderApiSmokeTests(unittest.TestCase):
    def request(self, path, payload=None):
        body = None if payload is None else json.dumps(payload).encode("utf-8")
        request = Request(
            f"{BASE_URL}{path}",
            data=body,
            headers={"Content-Type": "application/json"},
            method="GET" if payload is None else "POST",
        )

        try:
            response = urlopen(request, timeout=90)
        except HTTPError as error:
            response = error

        with response:
            content = response.read().decode("utf-8")
            return response.status, content

    def test_homepage_serves_trip_planner(self):
        status, content = self.request("/")

        self.assertEqual(status, 200)
        self.assertIn("TripMate AI", content)
        self.assertIn("Generate Draft", content)

    def test_health_endpoint_reports_core_features(self):
        status, content = self.request("/health")
        body = json.loads(content)

        self.assertEqual(status, 200)
        self.assertEqual(body["status"], "ok")
        self.assertIn("input_guardrail", body["features"])
        self.assertIn("human_in_the_loop", body["features"])

    def test_blank_trip_request_is_rejected_without_running_agents(self):
        status, content = self.request("/api/travel", {"message": "   "})
        body = json.loads(content)

        self.assertEqual(status, 400)
        self.assertFalse(body["success"])
        self.assertEqual(body["error"], "Message cannot be empty.")

    def test_revision_without_feedback_is_rejected(self):
        # The API validates feedback before attempting to resume this thread.
        status, content = self.request(
            "/api/travel/approve",
            {
                "thread_id": "validation-only",
                "approved": False,
                "feedback": "   ",
            },
        )
        body = json.loads(content)

        self.assertEqual(status, 400)
        self.assertFalse(body["success"])
        self.assertIn("revision feedback", body["error"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
