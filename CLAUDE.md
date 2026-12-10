@AGENTS.md

# Claude Code notes

AGENTS.md above holds all project rules. Follow it fully. The points below only add what is specific to Claude Code.

## At the start of every session

1. Read `MilestoneInstructions/project milestones.md` first. It overrides everything else.
2. Read only .md files, never the xlsx, pdf or docx.
3. Read the course files that match the milestone being worked on, then the matching draft in `Current Milestones/`.
4. Query the graph before writing: `graphify query "<topic>"`, `graphify explain "<node>"`, `graphify path "<A>" "<B>"` from the project root. Rebuild or update `graphify-out/graph.json` after changing anything other files depend on.

## Tools

- Humanizer: https://github.com/blader/humanizer. Clone it outside the project (for example into the scratchpad) and read its `SKILL.md` before writing prose. Treat it as embedded mode: return only the final text.
- Ponytail: https://github.com/dietrichgebert/ponytail. Used as a principle only (write only what the task needs). Do not install the plugin.
- Graphify: `pip install graphifyy` (already installed on the owner's machine). Docs and PDFs need an LLM for extraction, so the graph is built from nodes and edges written by hand from the .md files and then built and clustered with graphify's own functions.

## Behavior

- Do not generate a milestone until the user asks.
- Write generated milestones only into `Generated Milestones/` (the .md files, the MS Project XML and the SVGs). Change numbers in `Generated Milestones/source/model.py` or the templates in `source/tpl/`, then run `source/build.py`. Never hand-edit the generated files.
- Cost, resources, budget and quality follow PMBOK basics (user decision), labeled as such. Everything else follows the course files.
- Do not commit or push unless asked.
- The user's memory notes for this project are in the Claude memory folder for this directory. Keep them in step with this file.
