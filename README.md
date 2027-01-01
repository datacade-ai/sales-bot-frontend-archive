# Datacade · Sales campaign editor

The editor lets sales teams build a sequence of outreach steps visually and see which actions can follow each decision.

## Follow an edit

- The [workflow editor](src/pages/campaignV2/components/workflow/index.tsx) brings the canvas and campaign state together.
- The [node rules](src/services/campaignV2/workflow/nodeRules.ts) define which steps can connect.
- The [tree translator](src/services/campaignV2/workflow/treeTranslator.tsx) maps between the visual workflow and its underlying data structure.

## Related code

[Sales research](https://github.com/datacade-ai/sales-bot-ai-archive) · [Campaign orchestration](https://github.com/datacade-ai/sales-bot-backend-archive)

## About this archive

This is a source archive of a retired Datacade service. It contains selected application code for review. Configuration, supporting files and integrations have been omitted or redacted, so the archive cannot run on its own.

The export preserves the dates and merge structure of the original main branch. It uses contributor aliases and replaces commit messages with file summaries. Some commits have empty diffs because the files they changed were excluded. Commit IDs have changed.
