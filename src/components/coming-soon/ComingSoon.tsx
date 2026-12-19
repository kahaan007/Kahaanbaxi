"use client";

import { useState, type FormEvent } from "react";
import { countdownUnits } from "./countdown";
import { useNow } from "./useNow";
import styles from "./ComingSoon.module.css";

type Props = {
  launchAt: string;
  ownerName: string;
};

export function ComingSoon({ launchAt, ownerName }: Props) {
  const now = useNow();
  const [joined, setJoined] = useState(false);
  const units = countdownUnits(launchAt, now);

  // NOTE: matches the reference mockup, which stores nothing. Before this
  // ships to production, either wire it to a real list or remove the form.
  // Tracked in docs/architecture/system-architecture.md, "Open decisions".
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setJoined(true);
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
          {joined ? (
            <div role="status" className={styles.joined}>
              You are on the list.
            </div>
          ) : (
            <>
              <form className={styles.form} onSubmit={handleSubmit}>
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
                <button type="submit" className={styles.button}>
                  Notify me
                </button>
              </form>
              <p className={styles.note}>One email, on launch day. Nothing else.</p>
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
