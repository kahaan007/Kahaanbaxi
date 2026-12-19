"use client";

import { useState, type FormEvent } from "react";
import { Button, Caption, TextField } from "@/components/ui";
import { trackEvent } from "@/lib/analytics";
import { LAUNCH_LIST_FORM, submitLaunchList } from "./submitLaunchList";
import styles from "./LaunchListForm.module.css";

type Props = {
  caption?: string;
  className?: string;
  style?: React.CSSProperties;
};

/** Email signup posted to Netlify Forms (form "launch-list", see public/__forms.html). */
export function LaunchListForm({ caption = "One email when there's news. Nothing else.", className, style }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "joined" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    try {
      await submitLaunchList(event.currentTarget);
      setStatus("joined");
      // Only that it happened: the email address never goes to analytics.
      trackEvent("generate_lead", { form_name: "launch_list" });
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className={[styles.signup, className].filter(Boolean).join(" ")} style={style} data-analytics-section="launch_list">
      {status === "joined" ? (
        <div role="status" className={styles.joined}>
          You are on the list.
        </div>
      ) : (
        <>
          <form name={LAUNCH_LIST_FORM} className={styles.form} onSubmit={handleSubmit}>
            <input type="hidden" name="form-name" value={LAUNCH_LIST_FORM} />
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="company">Leave this empty</label>
              <input id="company" name="company" tabIndex={-1} autoComplete="off" />
            </div>
            <TextField
              id="email"
              label="Email address"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Email address"
            />
            <Button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Notify me"}
            </Button>
          </form>
          {status === "error" ? (
            <p role="alert" className={styles.error}>
              That didn&apos;t go through. Please try again.
            </p>
          ) : (
            <Caption>{caption}</Caption>
          )}
        </>
      )}
    </div>
  );
}
