// There is no sign-in yet, so the dashboard always edits this demo profile.
// When auth is added, read the signed-in user's username from the session here
// (and render the dashboard inside <Suspense>, since that makes it dynamic).

const DEMO_USERNAME = "ada";

export async function getCurrentUsername(): Promise<string> {
  return DEMO_USERNAME;
}
