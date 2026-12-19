"use client";

import { useState, type FormEvent } from "react";
import { RotatingHeadline } from "@/components/reflections/RotatingHeadline";
import { Button, Caption, Display, Kicker, Lede, PageShell, Panel, TextField, reveal } from "@/components/ui";
import { countdownUnits } from "./countdown";
import { LAUNCH_LIST_FORM, submitLaunchList } from "./submitLaunchList";
import { useNow } from "./useNow";
import styles from "./ComingSoon.module.css";

type Props = {
  launchAt: string;
  ownerName: string;
  /** Lines for the rotating headline. With none, the original headline shows. */
  headlines?: { id: string; text: string }[];
};

export function ComingSoon({ launchAt, ownerName, headlines = [] }: Props) {
  const now = useNow();
  const [status, setStatus] = useState<"idle" | "sending" | "joined" | "error">("idle");
  const units = countdownUnits(launchAt, now);

  // Signups go to Netlify Forms (form "launch-list", see public/__forms.html).
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    try {
      await submitLaunchList(event.currentTarget);
      setStatus("joined");
    } catch {
      setStatus("error");
    }
  }

  const r0 = reveal(0);
  const r1 = reveal(1);
  const r2 = reveal(2);
  const r3 = reveal(3);
  const r4 = reveal(4);

  return (
    <PageShell ownerName={ownerName}>
      <main className={styles.main}>
        <Kicker className={r0.className} style={r0.style}>
          Coming soon.
        </Kicker>
        {headlines.length > 0 ? (
          <RotatingHeadline lines={headlines} className={r1.className} style={r1.style} />
        ) : (
          <Display className={r1.className} style={r1.style}>
            Arrive in the dark.
          </Display>
        )}
        <Lede className={r2.className} style={r2.style}>
          Something new is on its way. Leave your email and be the first to know.
        </Lede>

        <div className={`${styles.signup} ${r3.className}`} style={r3.style}>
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
                <Caption>One email, on launch day. Nothing else.</Caption>
              )}
            </>
          )}
        </div>

        <Panel className={`${styles.countdown} ${r4.className}`} style={r4.style} aria-label="Time until launch">
          {units.map((unit) => (
            <div key={unit.label} className={styles.unit}>
              <div className={styles.unitValue}>{unit.value}</div>
              <div className={styles.unitLabel}>{unit.label}</div>
            </div>
          ))}
        </Panel>
      </main>
    </PageShell>
  );
}
