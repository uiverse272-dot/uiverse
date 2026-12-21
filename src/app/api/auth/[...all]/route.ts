import { getAuth } from "@/lib/auth";

/* Better Auth's endpoints: sign-in, callbacks, magic-link verification, session, sign-out */
async function handle(request: Request) {
  const auth = await getAuth();
  if (!auth) {
    /* every page asks who's signed in; with accounts off the answer is "nobody", not an error in the console */
    if (new URL(request.url).pathname.endsWith("/get-session")) return Response.json(null);
    /* 503, not 401 or 404: the mobile app keeps its session and retries later */
    return Response.json({ error: "Accounts are off on this server." }, { status: 503 });
  }
  return auth.handler(request);
}

export { handle as GET, handle as POST };
