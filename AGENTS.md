# Working in openhome-3d

- For new shapes, variants, moving parts, device effects or a model from a photo, follow [the modeling skill](skills/openhome-3d/SKILL.md). Start with `pnpm --silent run models`. Each record includes the source file.
- Keep the library usable without a browser, account or network. Use Three.js and local modules only. Keep floor plans, photos, serial numbers, entity IDs, credentials and control logic in the host.
- Existing keys appear in saved scenes. Keep keys, units, pivots and public exports compatible. New models need unique lowerCamelCase keys.
- Run `pnpm check` after edits. For a submodule, check the branch before committing, publish the library commit first, then update the host gitlink. Never stage a nested checkout as a directory of copied sources.
