---
trigger: always_on
description: "Keep the project update log (c7f58ac1-changes.txt) updated whenever files are changed in this project."
---

# Project Update Log Rule

Whenever you create, edit, delete, or build files in this project (`/Users/noey/Desktop/ThreeJS/03-first-threejs-project`):

1. **Always update [c7f58ac1-changes.txt](file:///Users/noey/Desktop/ThreeJS/03-first-threejs-project/c7f58ac1-changes.txt)** before concluding your response.
2. **Update the header**:
   - Update `Last Activity` with the current local (`+0700`) and UTC timestamps.
   - Add any newly created/modified file paths to `ALL FILES CREATED / MODIFIED ACROSS SESSION` if not already listed.
3. **Append a new entry** at the bottom of `c7f58ac1-changes.txt` matching its section format:
   - Header line: `UPDATE <N> | Conversation <id> | <local timestamp> (<UTC timestamp>)`
   - `USER REQUEST:`
   - `FILE CHANGES:` (tool/action and exact file paths)
   - `COMMANDS RUN:` (verification/build commands run, if any)
   - `SUMMARY OF CHANGES:` (concise summary of what changed and verification results)
4. Do not overwrite or delete previous turns/entries in `c7f58ac1-changes.txt`—only update the header metadata and append new entries chronologically.
