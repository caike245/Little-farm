# Little Farm agent workflow

## Required delegation

For every new Little Farm project request, the primary agent must first consult `farm_delegator`. The delegator analyzes the request, breaks it into small, independent work items, and assigns applicable items to the available specialist agents, such as `farm_designer`, `farm_programmer`, and `game_quality`.

The primary agent coordinates the work, resolves conflicts, integrates the results, and checks the finished deliverable before reporting completion. If an appropriate specialist is unavailable, the delegator must report that limitation and the primary agent should continue with the available capabilities.

Do not skip delegation merely because the request arrives in a new Work conversation. Read these project instructions at the start of each Little Farm task. If the project instructions or agent roster are not available in a session, state that limitation clearly rather than claiming delegation happened.

## Delivery to GitHub

When the user asks to publish or upload the project, include all project source files and required assets, preserve the existing project structure, and verify the resulting commit and repository contents. Do not claim the complete project was uploaded if only instructions, a subset of files, or a ZIP archive was committed.
