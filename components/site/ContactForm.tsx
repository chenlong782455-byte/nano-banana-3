"use client";
// The contact form: posts to the site's own Worker, which stores the message in D1.
import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setStatus("Sending…");
    try {
      const data = new FormData(form);
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(data.get("email") || ""), message: String(data.get("message") || "") }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (response.ok && body.ok) {
        setStatus("Message received — we reply by email, usually within two business days.");
        form.reset();
      } else {
        setStatus(body.error === "invalid_message" ? "Please write a message of at least 10 characters." : "Something went wrong storing your message. Please try again.");
      }
    } catch {
      setStatus("Something went wrong storing your message. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit}>
      <label className="field">
        <span className="field-label">Your email</span>
        <input type="email" name="email" required autoComplete="email" placeholder="you@example.com" />
      </label>
      <label className="field">
        <span className="field-label">Message</span>
        <textarea name="message" required rows={6} minLength={10} placeholder="What can we help you with?" />
      </label>
      <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
      <p className="form-status" data-shipsite-status role="status" aria-live="polite">{status}</p>
    </form>
  );
}
