"use client";

import { useState, type FormEvent } from "react";
import { countdownUnits } from "./countdown";
import { LAUNCH_LIST_FORM, submitLaunchList } from "./submitLaunchList";
import { useNow } from "./useNow";
import styles from "./ComingSoon.module.css";

type Props = {
  launchAt: string;
  ownerName: string;
};

export function ComingSoon({ launchAt, ownerName }: Props) {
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

  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowWarm}`} />
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowCool}`} />

      <main className={styles.main}>
        <p className={`${styles.kicker} ${styles.up}`}>Coming soon.</p>
        <h1 className={`${styles.title} ${styles.up} ${styles.d1}`}>Arrive in the dark.</h1>
        <p className={`${styles.lede} ${styles.up} ${styles.d2}`}>
          Something new is on its way. Leave your email and be the first to know.
        </p>

        <div className={`${styles.signup} ${styles.up} ${styles.d3}`}>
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
                <label htmlFor="email" className="visually-hidden">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Email address"
                  className={styles.input}
                />
                <button type="submit" className={styles.button} disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Notify me"}
                </button>
              </form>
              {status === "error" ? (
                <p role="alert" className={styles.error}>
                  That didn&apos;t go through. Please try again.
                </p>
              ) : (
                <p className={styles.note}>One email, on launch day. Nothing else.</p>
              )}
            </>
          )}
        </div>

        <div className={`${styles.countdown} ${styles.up} ${styles.d4}`} aria-label="Time until launch">
          {units.map((unit) => (
            <div key={unit.label} className={styles.unit}>
              <div className={styles.unitValue}>{unit.value}</div>
              <div className={styles.unitLabel}>{unit.label}</div>
            </div>
          ))}
        </div>
      </main>

      <footer className={styles.footer}>
        <span>{ownerName}</span>
      </footer>
    </div>
  );
}
