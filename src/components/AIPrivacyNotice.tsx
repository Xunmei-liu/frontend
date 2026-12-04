import { useEffect, useState } from "react";
import { publicFetch } from "../lib/api";

type Policy = { provider: string; model?: string; configured: boolean; no_training_routing: boolean; account_privacy_confirmed?: boolean };

export default function AIPrivacyNotice({ id, expanded = false }: { id?: string; expanded?: boolean }) {
  const [policy, setPolicy] = useState<Policy | null>(null);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => publicFetch<Policy>("/ai/privacy", { timeoutMs: 10000 }))
      .then((value) => { if (active) setPolicy(value); })
      .catch(() => { if (active) setPolicy(null); });
    return () => { active = false; };
  }, []);

  const openrouter = policy?.configured && policy.provider === "openrouter" && policy.no_training_routing;
  return (
    <aside id={id} className="create-hint" aria-label="AI processing and instructor privacy">
      <p>
        <strong>Your materials remain yours.</strong>{" "}
        Uploading materials does not transfer any intellectual property rights you hold to our project.
        We do not claim ownership of your uploaded images, slides, or course materials.
      </p>
      <p>
        <strong>For instructors: your content and AI.</strong>{" "}
        {openrouter ? <>
          Images are sent through OpenRouter to {policy.model === "openai/gpt-4o" ? "GPT-4o" : "the configured AI model"} for diagram detection and descriptions.
          We do not train models on your uploads, and we restrict AI routing to providers with no-training policies.
          {policy.account_privacy_confirmed && <> OpenRouter&apos;s input/output logging and reuse options are disabled for our account.</>}
          {" "}Some data may still be retained when required for safety or legal compliance.
        </> : policy?.configured && policy.provider === "gemini" ? <>
          Images are sent to Google&apos;s Gemini API for diagram detection and descriptions.
          Data use depends on the provider&apos;s terms and account settings; no no-training assurance is made for this configuration.
        </> : <>
          Images are processed by an external AI service. The current provider and privacy settings could not be confirmed.
        </>}
        {" "}Avoid uploading confidential information, and review AI-generated results before sharing.
      </p>
      <p>Your images and descriptions are saved on our servers for review and sharing. This is not a local-only tool.</p>
      {openrouter && <details open={expanded || undefined}>
        <summary>Data handling details</summary>
        <p>
          OpenRouter also records request metadata, such as token counts and timing.
          Provider retention and OpenRouter&apos;s own input/output logging or reuse settings are separate controls.
          {policy.account_privacy_confirmed
            ? " The account administrator has confirmed that logging and reuse are off."
            : " Administrators must keep logging and reuse off."}
          {" "}No-training routing does not mean zero retention.
          This is not a guarantee of zero storage.
          {" "}<a href="https://openrouter.ai/docs/guides/privacy/data-collection">OpenRouter data policy</a>
          {" · "}<a href="https://openrouter.ai/docs/guides/features/zdr">Retention policy</a>
        </p>
      </details>}
    </aside>
  );
}
