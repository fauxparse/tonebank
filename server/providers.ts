import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import type { Settings } from "../src/shared/rig.ts";
export async function query(
  { provider, model, effort }: Settings,
  prompt: string,
  env: Record<string, string>,
) {
  if (provider === "GLM") {
    if (!env.ZAI_API_KEY) throw Error("Add ZAI_API_KEY to .env.local and restart Tonebank.");
    const r = await fetch(
      (env.ZAI_BASE_URL || "https://api.z.ai/api/paas/v4") + "/chat/completions",
      {
        method: "POST",
        headers: { Authorization: "Bearer " + env.ZAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: model || "glm-5.4",
          messages: [{ role: "user", content: prompt }],
          thinking: { type: effort },
        }),
        signal: AbortSignal.timeout(180000),
      },
    );
    if (!r.ok) throw Error("GLM returned " + r.status + ". Check your key, endpoint and model.");
    return (await r.json()).choices[0].message.content;
  }
  const codex = provider === "Codex";
  const args = codex
    ? [
        "exec",
        "--ignore-user-config",
        "--ephemeral",
        "--no-subagents",
        "--skip-git-repo-check",
        "--sandbox",
        "read-only",
        "-c",
        'model_reasoning_effort="' + effort + '"',
      ]
    : ["-p", "--no-session-persistence", "--tools", "", "--strict-mcp-config", "--effort", effort];
  if (model) args.push("--model", model);
  if (codex) args.push("-");
  const cwd = await mkdtemp(join(tmpdir(), "tonebank-"));
  try {
    return await new Promise<string>((resolve, reject) => {
      const child = execFile(
        provider.toLowerCase(),
        args,
        { cwd, timeout: 180000, maxBuffer: 4e6 },
        (err, out) => {
          if (err)
            reject(Error(provider + " failed. Check CLI sign-in, model and effort, or retry."));
          else resolve(out);
        },
      );
      child.stdin?.on("error", () => {}).end(prompt);
    });
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
