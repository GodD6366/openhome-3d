---
name: openhome-3d
description: Find, add or adapt Three.js home models, variants, moving parts and visual effects in openhome-3d. Use for modeling a device from dimensions, a photo or a product reference, including when this library is a submodule.
---

# Model a device

Run commands in the directory containing this package's package.json. In HomeOps, install from the workspace root with `pnpm install --frozen-lockfile` first.

1. Run `pnpm --silent run models` to find a comparable object, then `pnpm --silent run models curtain` with the chosen key. Inspect the returned source and the interfaces in `src/kit.ts`. Unknown keys render a placeholder, so confirm registration with the CLI.
2. Record the silhouette, mounting face, dimensions and moving parts. Prefer manufacturer dimensions. For a photo, anchor proportions to one known length, label estimates and leave the photo outside Git. Pass placement, device binding and automation back to the host.
3. Reuse width, height and depth for dimensional differences. Use a variant when topology or details differ within one family. For a new shape, add a property in the relevant category's `defineModels` block. See [the sensor example](../../README.md#增加型号). A new category needs an import and a single entry in `MODEL_GROUPS` in `src/index.ts`, matching its source file name.
4. Dimensions in the spec are millimetres. The kit exposes w, h and d in metres. Face +Z with Y up. Use the bottom centre for freestanding objects, and the mount for suspended objects. Use b or c for static primitives with bottom Y. Use add for custom geometry centred at its supplied origin. Build matching compact geometry for large occluders.
5. Use attach for moving child meshes, sync for absolute state, and `src/effects.ts` for animated overlays driven by the host clock. Avoid cumulative transforms. Preserve the previous pose for missing measurements. Reuse the host disposal contract. Compare two instances to catch shared state.
6. Run `pnpm check` and query the exact new key. Compare bounds with the intended dimensions. Check front, side and overhead views in the host for visible changes, including both ends of a moving part. Report assumptions, verified checks, and any unverified visual details separately.

Example request in Chinese

> 参考已有 motionSensor，做一个 80 × 48 × 18 毫米的墙贴传感器。正面增加状态灯，按 powered 更新。验证两台设备状态互不影响，给出模型键、尺寸和宿主调用示例。
