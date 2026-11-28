/** The address tests call the app on. */
export const TEST_ORIGIN = "http://localhost";

export const TEST_ACCOUNT = { name: "Test Owner", email: "owner@example.com", password: "correct-horse-battery" };

interface TestApp {
  request(input: Request): Response | Promise<Response>;
}

/** Creates the test account and returns the cookie header that signs later requests in. Never import this from app code. */
export async function signUp(app: TestApp): Promise<string> {
  const response = await app.request(
    new Request(`${TEST_ORIGIN}/api/auth/sign-up/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: TEST_ORIGIN },
      body: JSON.stringify(TEST_ACCOUNT),
    }),
  );
  if (!response.ok) throw new Error(`Sign-up failed with status ${response.status}: ${await response.text()}`);
  return readSetCookies(response.headers)
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

/** The server types lack `getSetCookie`, which the test runtime has. */
function readSetCookies(headers: Headers): string[] {
  return (headers as Headers & { getSetCookie(): string[] }).getSetCookie();
}
