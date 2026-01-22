import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

/**
 * Auth configuration
 * Exported so it can be reused by getServerSession()
 */
export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/gmail.send",
        },
      },
    }),
  ],

  callbacks: {
    async jwt({ token, account }) {
      // Runs on sign in
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },

    async session({ session, token }) {
      // Make accessToken available on client
      session.accessToken = token.accessToken;
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

// NextAuth handler
const handler = NextAuth(authOptions);

// App Router requires GET & POST exports
export { handler as GET, handler as POST };
