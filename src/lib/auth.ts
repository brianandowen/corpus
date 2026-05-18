import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { sql } from "./db";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;

        const rows = (await sql`
          SELECT id, username, display_name, password_hash
          FROM users WHERE username = ${credentials.username}
        `) as Array<{
          id: number;
          username: string;
          display_name: string;
          password_hash: string;
        }>;

        if (rows.length === 0) return null;
        const user = rows[0];

        const ok = await bcrypt.compare(credentials.password, user.password_hash);
        if (!ok) return null;

        return {
          id: String(user.id),
          name: user.display_name,
          email: user.username,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.displayName = user.name ?? "";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.userId;
        session.user.name = token.displayName as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
