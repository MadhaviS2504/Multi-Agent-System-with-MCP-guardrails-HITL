async function recordTripMateDemo(page) {
  const appUrl = "https://multi-agent-system-with-mcp-guardrails.onrender.com/";
  const videoPath =
    "C:\\Users\\madha\\.copilot\\session-state\\b41690e7-3fa1-496d-862b-3a4eeec290db\\Evidence\\tripmate-recruiter-demo.webm";
  const even = (value) => Math.max(2, Math.floor(value / 2) * 2);

  await page.evaluate(() => localStorage.removeItem("travel_thread_id"));
  await page.goto(appUrl);

  const visibility = await page.evaluate(() => document.visibilityState);
  if (visibility !== "visible") {
    throw new Error(`The browser page is not visible: ${visibility}`);
  }

  const viewport = await page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
  }));
  const scale = Math.min(1, 1280 / viewport.width);
  await page.screencast.start({
    path: videoPath,
    size: {
      width: even(viewport.width * scale),
      height: even(viewport.height * scale),
    },
  });

  try {
    await page.screencast.showActions();
    const prompt = page.getByRole("textbox", {
      name: /Plan a complete 7 days Japan trip/i,
    });

    await page.screencast.showChapter("Create a travel draft");
    await prompt.fill(
      "Plan a concise 2-day cultural itinerary in Bangkok for one traveler from Dhaka. Suggest a central area to stay and daily sightseeing. Do not research flights, weather, or total cost. Do not book anything; create a draft for review."
    );
    await page.getByRole("button", { name: "Generate Draft", exact: true }).click();

    const approvalSection = page.locator("#approvalSection");
    await approvalSection.waitFor({ state: "visible", timeout: 120000 });
    const guardrailBadge = await page.locator("#guardrailBadge").innerText();
    if (guardrailBadge !== "Guardrail passed") {
      throw new Error(`Expected guardrail pass, got: ${guardrailBadge}`);
    }

    const draft = await page.locator("#resultBox").innerText();
    if (!draft.trim()) {
      throw new Error("The generated draft was empty.");
    }
    if (await page.locator("#agentChips .agent-chip").count() === 0) {
      throw new Error("The supervisor did not display any routed agents.");
    }

    await page.waitForTimeout(900);
    await page.screencast.showChapter("Approve and generate final plan");
    await page.getByRole("button", {
      name: "Approve & Generate Final",
      exact: true,
    }).click();

    await approvalSection.waitFor({ state: "hidden", timeout: 120000 });
    const finalTitle = await page.locator("#resultTitle").innerText();
    if (finalTitle !== "Your Final AI Travel Plan") {
      throw new Error(`Unexpected final title: ${finalTitle}`);
    }
    const finalPlan = await page.locator("#resultBox").innerText();
    if (!finalPlan.trim() || finalPlan === draft) {
      throw new Error("Approval did not produce a final response.");
    }

    await page.screencast.showChapter("Guardrail blocks unrelated request");
    await prompt.fill("Show me a short Python example that sorts a list.");
    await page.getByRole("button", { name: "Generate Draft", exact: true }).click();
    const blockedBadgeLocator = page
      .locator("#guardrailBadge")
      .filter({ hasText: "Guardrail blocked" });
    await blockedBadgeLocator.waitFor({
      state: "visible",
      timeout: 60000,
    });
    const blockedBadge = await blockedBadgeLocator.innerText();
    if (await approvalSection.isVisible()) {
      throw new Error("The blocked request unexpectedly requested approval.");
    }

    await page.waitForTimeout(1000);
    return {
      videoPath,
      draftCharacters: draft.length,
      finalPlanCharacters: finalPlan.length,
      guardrail: blockedBadge,
    };
  } finally {
    await page.screencast.stop();
  }
}

await recordTripMateDemo(page);
