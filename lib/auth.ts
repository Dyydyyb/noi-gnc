import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const AUTH_SECRET =
  process.env.NEXTAUTH_SECRET || "noi-gnc-necochea-secret-fallback-2026";

export const authOptions: NextAuthOptions = {
  secret: AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 días
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credenciales",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        const email = credentials.email.trim().toLowerCase();

        if (process.env.DATABASE_URL) {
          try {
            const { prisma } = await import("./prisma");
            const user = await prisma.user.findUnique({ where: { email } });
            if (user) {
              const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
              if (!isValid) return null;
              return {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
              };
            }
          } catch (err) {
            console.warn("Auth DB fallback:", err);
          }
        }

        // Fallback cuando no hay base de datos conectada aún en serverless
        if (email === "admin@noignc.com.ar" && credentials.password === "NoiGnc2026!") {
          return {
            id: "demo-admin",
            name: "Administrador Noi GNC",
            email: "admin@noignc.com.ar",
            role: "ADMIN",
          };
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "OPERADOR";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id = token.id as string;
        (session.user as { id?: string; role?: string }).role = token.role as string;
      }
      return session;
    },
  },
};
