import { Field, Input, Select } from "../../ui/Fields";
import { useState } from "react";
import type { Settings } from "../../shared/rig";
import { Button } from "../../ui/Button";
export function SettingsForm({ config, save }: { config: Settings; save: (v: Settings) => void }) {
  const [draft, set] = useState(config);
  const glm = draft.provider === "GLM";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      <Field>
        Provider
        <Select
          value={draft.provider}
          onChange={(e) =>
            set({
              provider: e.target.value as Settings["provider"],
              model: "",
              effort: e.target.value === "GLM" ? "enabled" : "medium",
            })
          }
        >
          <option>Codex</option>
          <option>Claude</option>
          <option>GLM</option>
        </Select>
      </Field>
      <Field>
        Model
        <Input
          pattern="[a-zA-Z0-9][a-zA-Z0-9._:\/\-]{0,99}"
          value={draft.model}
          onChange={(e) => set({ ...draft, model: e.target.value })}
          placeholder={glm ? "glm-5.4" : "CLI default"}
          list="models"
        />
      </Field>
      <datalist id="models">
        {(glm
          ? ["glm-5.4", "glm-4.7"]
          : draft.provider === "Claude"
            ? ["sonnet", "opus", "haiku"]
            : ["gpt-5.4", "gpt-5.3-codex"]
        ).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <Field>
        {glm ? "Thinking" : "Reasoning effort"}
        <Select
          value={draft.effort}
          onChange={(e) => set({ ...draft, effort: e.target.value as Settings["effort"] })}
        >
          {(glm ? ["enabled", "disabled"] : ["low", "medium", "high"]).map((x) => (
            <option key={x}>{x}</option>
          ))}
        </Select>
      </Field>
      <p className="text-sm text-muted">
        {glm
          ? "Uses ZAI_API_KEY from .env.local."
          : `Uses your local ${draft.provider} CLI sign-in.`}
      </p>
      <Button className="mt-6 w-full">Apply settings</Button>
    </form>
  );
}
