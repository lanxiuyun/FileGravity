<!-- gitnexus:start -->
# GitNexus MCP

This project is indexed by GitNexus as **FileGravity** (126 symbols, 320 relationships, 19 execution flows).

## Always Start Here

1. **Read `gitnexus://repo/{name}/context`** — codebase overview + check index freshness
2. **Match your task to a skill below** and **read that skill file**
3. **Follow the skill's workflow and checklist**

> If step 1 warns the index is stale, run `npx gitnexus analyze` in the terminal first.

## Skills

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->

## Current Customizations

- User-facing branding has been unified from `Favorites` to `FileGravity` in the sidebar view title, context-menu labels, settings title, and README text.
- The `Add to FileGravity` action now prompts the user to choose a target group before saving the item.
- The sidebar title actions `Change Current Group` and `Toggle Sort` were removed from `contributes.menus.view/title`.
- Extension version is now `26.4.14` in `package.json` and `package-lock.json`.
- Packaging uses the existing scripts in `package.json`: `cmd /c npm run pk` builds and creates the `.vsix`.
