import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "./prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { prof: true, parent: true },
        });

        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: `${user.prenom} ${user.nom}`,
          role: user.role,
          profId: user.prof?.id ?? null,
          parentId: user.parent?.id ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.profId = (user as any).profId;
        token.parentId = (user as any).parentId;
      }
      // Always refresh from DB so stale tokens get profId/parentId
      if (token.sub && (!token.profId && !token.parentId)) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          include: { prof: true, parent: true },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.profId = dbUser.prof?.id ?? null;
          token.parentId = dbUser.parent?.id ?? null;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role;
        (session.user as any).profId = token.profId;
        (session.user as any).parentId = token.parentId;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET ?? "ecole-saas-secret-2026",
};
