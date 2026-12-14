"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { reportDesignAction } from "@/lib/gallery-actions";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function ReportForm({ designId }: { designId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  if (!open) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
        Report
      </Button>
    );
  }

  return (
    <form
      className="w-full space-y-2 rounded-xl border p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setMessage("");
        try {
          const result = await reportDesignAction(
            designId,
            reason,
            turnstileToken,
          );
          setMessage(result.ok ? "Report sent to the moderators." : (result.error ?? "Could not send the report."));
          if (result.ok) setReason("");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="report-reason" className="text-xs font-medium">
        What is wrong with this design?
      </label>
      <Textarea
        id="report-reason"
        value={reason}
        rows={3}
        maxLength={500}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Copyright, offensive content, spam..."
      />
      {TURNSTILE_SITE_KEY ? (
        <TurnstileWidget siteKey={TURNSTILE_SITE_KEY} onToken={setTurnstileToken} />
      ) : null}
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" variant="outline" disabled={busy}>
          {busy ? "Sending..." : "Send report"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
      </div>
      {message ? (
        <p className="text-xs text-muted-foreground" role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
