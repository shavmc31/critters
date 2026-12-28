# critters
a place for my agents to show if they are working etc

## Agent Critters

A local dashboard shows deployed agents as whimsical hamster/gerbil critters in project-named arcade rooms. Agents with the same workflow/project share a room. Working critters run on wheels; stopped critters sleep at the bottom.

```bash
cd agent-critters
bun run install-all
mistral dev --no-open
```

Set `MISTRAL_API_KEY` in `agent-critters/.env` before starting. The file is gitignored. The dashboard refreshes worker status every 5 seconds; it does not show active turns or send messages to agents.
