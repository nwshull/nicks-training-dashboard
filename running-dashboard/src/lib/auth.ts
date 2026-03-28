import { NextAuthOptions } from "next-auth";

export const authOptions: NextAuthOptions = {
  providers: [
    {
      id: "strava",
      name: "Strava",
      type: "oauth",
      authorization: {
        url: "https://www.strava.com/oauth/authorize",
        params: {
          scope: "activity:read_all",
          response_type: "code",
        },
      },
      token: {
        url: "https://www.strava.com/api/v3/oauth/token",
        async request({ params, provider }) {
          const body = new URLSearchParams({
            client_id: provider.clientId!,
            client_secret: provider.clientSecret!,
            code: params.code!,
            grant_type: "authorization_code",
          });
          const res = await fetch("https://www.strava.com/api/v3/oauth/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body,
          });
          const tokens = await res.json();
          if (!res.ok) throw new Error(JSON.stringify(tokens));
          return { tokens };
        },
      },
      userinfo: "https://www.strava.com/api/v3/athlete",
      clientId: process.env.STRAVA_CLIENT_ID,
      clientSecret: process.env.STRAVA_CLIENT_SECRET,
      profile(profile) {
        return {
          id: String(profile.id),
          name: `${profile.firstname} ${profile.lastname}`,
          image: profile.profile,
        };
      },
    },
  ],
  callbacks: {
    async jwt({ token, account }) {
      // On initial sign in, persist tokens
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
        token.athleteId = account.providerAccountId;
      }

      // If token hasn't expired, return it
      if (Date.now() < (token.expiresAt as number) * 1000) {
        return token;
      }

      // Token expired, refresh it
      try {
        const response = await fetch("https://www.strava.com/api/v3/oauth/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: process.env.STRAVA_CLIENT_ID!,
            client_secret: process.env.STRAVA_CLIENT_SECRET!,
            grant_type: "refresh_token",
            refresh_token: token.refreshToken as string,
          }),
        });

        const refreshed = await response.json();

        if (!response.ok) throw refreshed;

        return {
          ...token,
          accessToken: refreshed.access_token,
          refreshToken: refreshed.refresh_token ?? token.refreshToken,
          expiresAt: refreshed.expires_at,
        };
      } catch (error) {
        console.error("Error refreshing Strava token:", error);
        return { ...token, error: "RefreshAccessTokenError" };
      }
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.athleteId = token.athleteId as string;
      session.error = token.error as string | undefined;
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
};
