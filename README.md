# Tonebank

Use Node 26 and pnpm 12. Run `pnpm install` and `pnpm dev`, then open http://localhost:5194. For a built version run `pnpm build` and `pnpm preview` instead. Keep the server local. It runs authenticated AI clients on your machine. Serving dist alone omits both APIs.

Search Apple’s iTunes catalog by artist, title or album, or enter a recording manually. Choosing a recording sends its metadata and the rig information to the selected AI. No recording is uploaded or analyzed. Use the circular arrow to generate again. Save individual patches before replacing a result. Saved patches, the current result and preferences live in this browser’s local storage for this exact origin. Clearing site data removes them.

## Navigation

Open `/` or select the Tonebank logo for a fresh search. TanStack Router tracks the recording, patch number, selected pedal, album and pending track in the URL. Back and Forward restore those selections. Opening a link never starts an AI request. The URL references browser data, so save patches you want to keep. Earlier unsaved recordings and albums are cached for the life of the tab.

## Public library

[Open the read-only library](https://fauxpar.se/tonebank/). Visitors can select a tone and inspect the pedals, guitar and amp settings. The initial example uses the built-in Today demo.

1. In the local app, open **Saved** and use the download button beside a patch.
2. Save the exported JSON file in `library/`. Check its contents before committing. Each file includes one patch, its notes and the recording details. The filename supplies the public link ID, so keep it stable when updating a tone.
3. Commit the file and push to `main`. GitHub Actions validates the files, builds the viewer and deploys only `dist-viewer/`. Remove a file and push again to take it off the site. Git history stays public.

Run `pnpm build:viewer` to check the build locally. The standalone Vite configuration uses a separate entry point with environment file loading disabled. Keep credentials in ignored `.env.local` files. Never put credentials in library files or client-side `VITE_*` variables.

## Sharing

Select **Share** to copy a snapshot of the current patch or all patches for a recording. Links open in the Pages viewer by default. Sharing a link does not add a file to the public library. Anyone with the link can read the included notes and settings.

Version 1 links use `#share=v1.` followed by base64url-encoded DEFLATE data. Copy the entire fragment. To use a different viewer, set `VITE_SHARE_URL` in the local app's `.env.local` and restart Vite. To open a shared tone for editing locally, append the fragment to your local Tonebank URL.

## Albums

Choose an album in search or click a song’s album name. Check the track list and select **Generate all** for one AI request per song, or **Generate album overview** for a single set of representative tones. You can paste titles one per line for a manually entered album.

Switch between **All tracks** and **Overview** to revisit results without regenerating. Use **Start over** on a paused run or **Regenerate album** on a completed run to replace the track results. Saved patches and the overview are preserved.

The queue runs in the current tab. Open finished tracks while it runs, pause after a track, or save all ready patches. Completed tracks survive a refresh. Resume skips those tracks and uses the current provider settings. Closing a tab during a request can still use provider quota. Save the album before replacing it to keep the results in your library.

## Providers

- Codex and Claude use the locally installed, signed-in CLI on PATH. Leave model blank for the CLI default or enter an available model ID. Choose low, medium or high effort where supported.
- GLM is the default and uses Z.AI chat completions. Add `ZAI_API_KEY=...` to .env.local and restart the server. The default endpoint is https://api.z.ai/api/paas/v4. Set ZAI_BASE_URL to a compatible API base if needed. Check your plan’s API access and billing. GLM exposes thinking on or off.

## Adjusting a tone

Drag around a dial to turn it, or move an EQ fader vertically. Hold Shift for finer movement. Arrow keys adjust one step. Click a value to type it, then press Enter or click away. Escape cancels. Double-click a dial or fader to restore its original setting.

Changes apply to the selected patch and automatically update saved copies and the current album in this browser. Save a new patch to keep it in your library. **Reset tone** restores the original settings without changing the patch name. The amp controls describe your front-input setup. These edits do not send commands to the pedal or amplifier.

## Rig

[LP5 → GP-150 → Laney LV300](https://matt-guitar-rig.fauxparse.chatgpt.site). Use the clean front input, set amp EQ to noon and turn amp reverb off. Start at low volume and level-match by ear. Bypass unlisted blocks. Use free time (Sync off) for Hz and ms settings.

The local catalog in `src/shared/bank.json` is based on [Valeton’s firmware 1.1.1 effect list](https://www.valeton.net/download/320/effect-list/24264/gp-150_effect-list_en_firmware-v1-1-1-pdf.pdf). Values follow the listed parameter order, with chorus controls adjusted for this rig. Model names and control counts are checked. Ranges, switch options and firmware differences still need confirmation on the pedal. These are manual setup guides, not hardware preset files.

The initial Today patches came from Codex. Artwork comes from the iTunes catalog. Button.tsx and Slot.tsx adapt the Animate UI registry primitives under Animate-UI-LICENSE.md.

Run `pnpm test`, `pnpm lint`, `pnpm format` and `pnpm build` for development.
