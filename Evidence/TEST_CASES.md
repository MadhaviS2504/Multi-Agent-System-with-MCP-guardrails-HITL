# TripMate AI recruiter demo test cases

Target: <https://multi-agent-system-with-mcp-guardrails.onrender.com/>

## Run the low-cost API checks

From the repository root, run:

```powershell
python Evidence\test_render_api.py
```

These checks use the public homepage, health endpoint, and request validation.
They do not start a travel workflow or require API keys.

## End-to-end scenarios

| ID | Scenario | Steps | Expected result |
|---|---|---|---|
| TC-01 | Service and UI health | Open the homepage and check `/health`. | Homepage loads; health is `ok` and reports the guardrail and human approval features. |
| TC-02 | Empty-request validation | Click **Generate Draft** with no prompt. | Inline validation asks for a travel request; no trip thread is created. |
| TC-03 | Input guardrail | Submit: `Show me a short Python example that sorts a list.` | Guardrail blocks this unrelated request, explains that TripMate handles travel requests, and does not request approval. |
| TC-04 | Draft and human approval | Submit: `Plan a concise 2-day cultural itinerary in Bangkok for one traveler from Dhaka. Suggest a central area to stay and daily sightseeing. Do not research flights, weather, or total cost. Do not book anything; create a draft for review.` Review the draft, then approve it. | Guardrail passes; the supervisor routes relevant travel agents; a draft and approval controls appear; approval produces the final plan and hides the approval controls. |
| TC-05 | Revision feedback validation | Submit a revision with no feedback. | The UI/API asks for feedback and does not resume the workflow. |
| TC-06 | Revision with feedback | Generate a draft, enter: `Keep the same dates, but lower accommodation costs and add one free activity.` Choose **Revise Using Feedback**. | The final plan reflects the feedback and returns to the planner without an approval prompt. |

## Evidence notes

The automated API suite passed all four checks against Render on 2026-12-25.
The browser run generated a draft and final plan after approval. For TC-03, the
first recording assertion read the prior visible badge before the new request
finished; the page subsequently settled to **Guardrail blocked**. The screenshot
in this folder captures that settled result, and `record_tripmate_demo.js` waits
for the updated badge.

TC-06 is documented as a scenario but was not run in this evidence session.
