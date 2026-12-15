import { clerkMiddleware } from "@clerk/nextjs/server";

// Clerk needs the middleware to read sessions, but it makes no access
// decisions here: /dashboard and its server actions each check auth()
// themselves. signInUrl keeps redirects on the app's own /sign-in page
// instead of Clerk's hosted Account Portal.
export default clerkMiddleware({
  signInUrl: "/sign-in",
  signUpUrl: "/sign-up",
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
