import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'
import { db } from '@costguardai/db'
import { users, workspaces } from '@costguardai/db'
import { eq } from 'drizzle-orm'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [GitHub, Google],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.email) {
        // Get or create user + workspace
        let dbUser = await db.query.users.findFirst({
          where: eq(users.email, user.email),
        })
        if (!dbUser) {
          const [newUser] = await db.insert(users).values({
            email: user.email,
            name: user.name ?? null,
            image: user.image ?? null,
          }).returning()
          dbUser = newUser
          // Auto-create workspace
          await db.insert(workspaces).values({
            name: `${user.name ?? user.email}'s workspace`,
            ownerId: newUser.id,
          })
        }
        // Get workspace
        const workspace = await db.query.workspaces.findFirst({
          where: eq(workspaces.ownerId, dbUser.id),
        })
        token.userId = dbUser.id
        token.workspaceId = workspace?.id
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.userId as string
      session.user.workspaceId = token.workspaceId as string
      return session
    },
  },
})
