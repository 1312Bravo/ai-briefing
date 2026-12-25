# Test AI Newsletter GitHub writes

Run only when the user requests a write test. Use GitHub repository `1312Bravo/ai-briefing` and branch `cloud-workflow-test`.

Read the repository's connector definitions and follow its AGENTS.md and pinned shared instructions. Check whether the test branch exists. If it is absent, create it from main. Preserve any existing branch content.

Research one recent AI model announcement from an official source. Prepare `SCHEDULED-TEST.md` containing the actual run date, a short supported summary, and a source link. Read an existing file before updating and use its current blob SHA. Preserve the existing file if the new content cannot be verified.

Write and fetch the file again from the test branch. Compare its content with the intended content and return the commit SHA, file link, and connector result. Do not modify main or merge the branch. Report permission errors directly. After an uncertain write outcome, check whether it succeeded before attempting another write.
