import type { NextAuthConfig } from "next-auth";

// Edge-compatible auth config - no DB or bcrypt imports
// This is used by middleware (which runs on the Edge runtime)
export const authConfig: NextAuthConfig = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.username = user.username;
        token.avatar = user.avatar;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.username = token.username as string;
        session.user.avatar = token.avatar as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
