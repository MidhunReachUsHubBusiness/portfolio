import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24, // 24 hours
    updateAge: 60 * 60, // refresh every 1 hour
  },
  trustHost: true,
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const isLoginPage = nextUrl.pathname.startsWith("/login");
      const isPublicApi =
        nextUrl.pathname.startsWith("/api/auth") ||
        nextUrl.pathname === "/api/health";

      if (isPublicApi) return true;

      if (isLoginPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }

      return isLoggedIn;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.tokenVersion =
          (user as { tokenVersion?: number }).tokenVersion ?? 1;
        token.role = "owner";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = String(token.id);
        session.user.email = String(token.email ?? "");
        session.user.name = String(token.name ?? "Admin");
        (session.user as { tokenVersion?: number }).tokenVersion = Number(
          token.tokenVersion ?? 1,
        );
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
