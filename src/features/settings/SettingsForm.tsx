import { Field, Input } from "../../ui/Fields";
import { Select } from "../../ui/Select";
import { useState } from "react";
import type { Settings } from "../../shared/rig";
import { Button } from "../../ui/Button";

const models = {
  GLM: ["glm-5.4", "glm-4.7"],
  Claude: ["CLI default", "sonnet", "opus", "haiku"],
  Codex: ["CLI default", "gpt-5.4", "gpt-5.3-codex"],
};
export function SettingsForm({ config, save }: { config: Settings; save: (v: Settings) => void }) {
  const [draft, set] = useState(config);
  const [custom, setCustom] = useState(
    !!config.model && !models[config.provider].includes(config.model),
  );
  const glm = draft.provider === "GLM";
  const choices = models[draft.provider];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      <Select<Settings["provider"]>
        label="Provider"
        options={["GLM", "Codex", "Claude"]}
        value={draft.provider}
        onChange={(provider) => {
          if (provider !== draft.provider) {
            setCustom(false);
            set({ provider, model: "", effort: provider === "GLM" ? "enabled" : "medium" });
          }
        }}
      />
      <Select
        label="Model"
        options={[...choices, "Custom"]}
        value={custom ? "Custom" : draft.model || choices[0]}
        onChange={(model) => {
          setCustom(model === "Custom");
          set({ ...draft, model: model === "Custom" || model === choices[0] ? "" : model });
        }}
      />
      {custom && (
        <Field>
          Model ID
          <Input
            required
            maxLength={100}
            pattern="[a-zA-Z0-9][a-zA-Z0-9._:\/\-]{0,99}"
            value={draft.model}
            onChange={(e) => set({ ...draft, model: e.target.value })}
          />
        </Field>
      )}
      <Select<Settings["effort"]>
        label={glm ? "Thinking" : "Reasoning effort"}
        options={glm ? ["enabled", "disabled"] : ["low", "medium", "high"]}
        value={draft.effort}
        onChange={(effort) => set({ ...draft, effort })}
      />
      <Button className="w-full">Apply settings</Button>
    </form>
  );
}
