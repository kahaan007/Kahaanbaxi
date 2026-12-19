/** Name of the Netlify form declared in public/__forms.html. */
export const LAUNCH_LIST_FORM = "launch-list";

/** Static file Netlify registers the form from; submissions post to it. */
export const NETLIFY_FORMS_PATH = "/__forms.html";

export async function submitLaunchList(form: HTMLFormElement): Promise<void> {
  const data = new FormData(form);
  const body = new URLSearchParams();
  data.forEach((value, key) => {
    if (typeof value === "string") body.append(key, value);
  });

  const response = await fetch(NETLIFY_FORMS_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new Error(`Signup failed with status ${response.status}`);
  }
}
