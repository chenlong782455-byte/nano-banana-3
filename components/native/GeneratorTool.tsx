// Nano Banana 3 — the generator bench: prompt, aspect ratio, progress, print.
// Words for states come from lib/ui-strings.ts by key (props, not literals).
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ToolStrings } from "@/lib/ui-strings";

const RATIOS = ["1:1", "4:3", "3:4", "16:9"] as const;
type Ratio = (typeof RATIOS)[number];
type OutputState = "idle" | "working" | "done" | "error" | "limit";

const RATIO_DIMS: Record<Ratio, [number, number]> = {
  "1:1": [1024, 1024],
  "4:3": [1152, 864],
  "3:4": [864, 1152],
  "16:9": [1280, 720],
};

export default function GeneratorTool({ strings }: { strings: ToolStrings }) {
  const [prompt, setPrompt] = useState("");
  const [ratio, setRatio] = useState<Ratio>("1:1");
  const [state, setState] = useState<OutputState>("idle");
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const [outRatio, setOutRatio] = useState<Ratio>("1:1");
  const [error, setError] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);
  const stopProgress = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => stopProgress, [stopProgress]);

  const [waitDismissed, setWaitDismissed] = useState(false);
  const [planTier, setPlanTier] = useState<string | null>(null);
  const [planLeft, setPlanLeft] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((me: { signed_in?: boolean; plan?: string | null; credits_remaining?: number | null } | null) => {
        if (me && me.signed_in && me.plan) {
          setPlanTier(me.plan);
          setPlanLeft(typeof me.credits_remaining === "number" ? me.credits_remaining : null);
        }
      })
      .catch(() => {});
  }, []);

  const ready = prompt.trim().length >= 20 && prompt.trim().length <= 600;
  const busy = state === "working";

  const start = useCallback(async () => {
    if (!ready || busy) {
      if (!busy) document.getElementById("nb3-prompt")?.focus();
      return;
    }
    // Human check: the Worker rate-limits per visitor while TURNSTILE_SECRET_KEY is not configured.
    setError(null);
    setImage(null);
    setState("working");
    setStage(0);
    setProgress(4);
    stopProgress();
    timer.current = setInterval(() => {
      setStage((s) => Math.min(s + 1, strings.stages.length - 1));
      setProgress((p) => (p < 88 ? p + 6 : p));
    }, 1600);

    const begun = Date.now();
    fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt.trim(), aspect_ratio: ratio, resolution: "1k" }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}) as any);
        const waited = Date.now() - begun;
        const finishAt = Math.max(0, 900 - waited);
        setTimeout(() => {
          stopProgress();
          setProgress(100);
          if (res.ok && data.state === "done" && data.image_base64) {
            setImage(`data:image/png;base64,${data.image_base64}`);
            setOutRatio(data.aspect_ratio as Ratio);
            setCredits(typeof data.credits_remaining === "number" ? data.credits_remaining : null);
            setState("done");
            setTimeout(() => outputRef.current?.scrollIntoView({ block: "nearest" }), 60);
          } else if (res.status === 429) {
            setState("limit");
            setError(data.error === "daily_free_allowance_used" ? strings.limitReached : data.error || strings.errorGeneric);
            setCredits(typeof data.credits_remaining === "number" ? data.credits_remaining : 0);
          } else if (res.status === 503 && data.error === "gemini_api_key_not_connected") {
            setState("error");
            setError(strings.notConnected);
          } else {
            setState("error");
            setError(data.error || strings.errorGeneric);
          }
        }, finishAt);
      })
      .catch(() => {
        stopProgress();
        setState("error");
        setError(strings.errorGeneric);
      });
  }, [busy, prompt, ratio, ready, stopProgress, strings]);


  const primaryLabel = busy
    ? strings.busyLabel
    : !ready
      ? strings.notReadyLabel
      : strings.readyLabel;
  const [w, h] = RATIO_DIMS[state === "done" && image ? outRatio : ratio];

  return (
    <section
      className="bench"
      id="bench"
      data-capability="nb3-generate"
      data-operation="generate"
      aria-label={strings.benchLabel}
      data-shipsite-plan={planTier ? `${planTier}${planLeft !== null ? ` · ${planLeft} credits left` : ""}` : undefined}
    >
      <div className="bench-form" ref={formRef}>
        <div>
          <label className="field-label" htmlFor="nb3-prompt">
            {strings.promptLabel}
          </label>
          <textarea
            id="nb3-prompt"
            name="prompt"
            data-tool-input="prompt"
            value={prompt}
            maxLength={600}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={strings.promptPlaceholder}
            aria-describedby="nb3-prompt-hint"
          />
          <p className="field-hint" id="nb3-prompt-hint">
            {prompt.trim().length}/600 · {strings.promptHint}
          </p>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field-label">{strings.ratioLabel}</legend>
          <div className="ratio-row" role="radiogroup" aria-label={strings.ratioLabel} data-tool-input="aspect-ratio">
            {RATIOS.map((r) => (
              <label className="ratio-chip" key={r}>
                <input
                  type="radio"
                  name="aspect_ratio"
                  value={r}
                  checked={ratio === r}
                  onChange={() => setRatio(r)}
                />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={busy ? "bench-progress show" : "bench-progress"} aria-hidden={!busy}>
          <p className="stage-line" aria-live="polite">
            {strings.stages[stage]}
          </p>
          <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={strings.progressLabel}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          {strings.waitOfferHref && !waitDismissed ? (
            <p className="wait-offer" style={{ marginTop: "0.6rem" }}>
              {strings.waitOfferText}{" "}
              <a href={strings.waitOfferHref}>{strings.waitOfferLink}</a>
              {" · "}
              <button
                type="button"
                onClick={() => setWaitDismissed(true)}
                style={{ background: "none", border: 0, color: "inherit", textDecoration: "underline", cursor: "pointer", font: "inherit", padding: 0 }}
              >
                {strings.dismissLabel}
              </button>
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className={busy ? "btn btn-primary is-busy" : "btn btn-primary"}
          aria-disabled={!ready || busy ? "true" : undefined}
          data-tool-primary
          onClick={start}
          style={busy ? { opacity: 0.8 } : undefined}
        >
          {busy ? strings.busyLabel : primaryLabel}
        </button>
        <p className="tool-note">{strings.freeLine}</p>
      </div>
      <div className="bench-print">
        <div
          id="tool-output"
          data-tool-output
          data-state={state}
          ref={outputRef}
          aria-live="polite"
        >
          {image ? (
            <figure style={{ margin: 0 }}>
              <div className="print-frame">
                <span className="print-tape" aria-hidden="true" />
                <img src={image} alt={strings.resultAlt} width={w} height={h} />
              </div>
              <figcaption className="bench-output-caption" style={{ marginTop: "0.7rem" }}>
                {strings.resultCaption} · {outRatio}
                {credits !== null ? ` · ${strings.creditsLeft}: ${credits}` : ""}
              </figcaption>
            </figure>
          ) : (
            <div className="print-frame">
              <div
                className="print-empty"
                style={ratio !== "1:1" ? { aspectRatio: `${w} / ${h}` } : undefined}
              >
                {state === "working" ? strings.stages[stage] : state === "limit" ? strings.limitReached : strings.emptyText}
              </div>
            </div>
          )}
        </div>
        {error ? (
          <p className="state-line error" role="alert">
            {error}
          </p>
        ) : null}
        {image ? (
          <a
            className="btn btn-secondary"
            href={image}
            download={`nano-banana-3-${outRatio.replace(":", "x")}.png`}
          >
            {strings.downloadLabel}
          </a>
        ) : null}
        <p className="tool-note">{strings.printNote}</p>
      </div>
    </section>
  );
}
