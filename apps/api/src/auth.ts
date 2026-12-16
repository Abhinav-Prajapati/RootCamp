import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { admin } from 'better-auth/plugins/admin'
import type { Db } from '@rootcamp/db'

import type { Bindings } from './types'

import { Resend } from 'resend'

export function createAuth(env: Bindings, db: Db) {
  if (!env.BETTER_AUTH_TRUSTED_ORIGINS) {
    console.error('[Auth Error] No trusted origin found. Please set BETTER_AUTH_TRUSTED_ORIGINS in your environment variables.');
  }

  if (!db) {
    throw new Error('[Auth Error] Database instance (Db) is required for createAuth')
  }

  // Without RESEND_API_KEY (local dev) emails are printed to the console
  // instead of sent, so verification / reset links can be opened from the log.
  const resend: Pick<Resend, 'emails'> = env.RESEND_API_KEY
    ? new Resend(env.RESEND_API_KEY)
    : {
        emails: {
          send: async (payload: { to: string | string[]; subject: string; html?: string }) => {
            const links = [...(payload.html ?? '').matchAll(/href="([^"]+)"/g)].map((m) => m[1])
            console.log(`[dev email] to=${payload.to} subject="${payload.subject}"\n  ${links.join('\n  ')}`)
            return { data: null, error: null }
          },
        } as unknown as Resend['emails'],
      };

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: env.BETTER_AUTH_TRUSTED_ORIGINS ? env.BETTER_AUTH_TRUSTED_ORIGINS.split(',').map(s => s.trim()) : [],
    database: drizzleAdapter(db, { provider: 'pg' }),
    plugins: [
      admin({
        defaultRole: 'student',
        adminRoles: ['admin'],
      }),
    ],
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
      github: {
        clientId: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
      },
    },
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ['google', 'github'],
      },
    },
    user: {
      additionalFields: {
        modulesCompleted: {
          type: "number",
          required: false,
          defaultValue: 0,
          input: false,
        },
        totalXp: {
          type: "number",
          required: false,
          defaultValue: 0,
          input: false,
        },
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url, token }) => {
        const urlObj = new URL(url);
        const callbackURL = urlObj.searchParams.get('callbackURL');
        const verifyLink = callbackURL ? `${callbackURL}?token=${token}` : url;

        await resend.emails.send({
          from: 'RootCamp <noreply@rootcamp.xyz>',
          to: user.email,
          subject: 'Verify your RootCamp email address',
          html: `
            <div style="font-family: sans-serif; max-w-xl; margin: 0 auto;">
              <h1>Welcome to RootCamp!</h1>
              <p>Hi ${user.name},</p>
              <p>Thanks for signing up. Please verify your email address by clicking the link below:</p>
              <p><a href="${verifyLink}" style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 6px;">Verify Email</a></p>
              <p>If you didn't request this, you can safely ignore this email.</p>
            </div>
          `,
        });
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, url }) => {
        await resend.emails.send({
          from: 'RootCamp <noreply@rootcamp.xyz>',
          to: user.email,
          subject: 'Reset your RootCamp password',
          html: `
            <div style="font-family: sans-serif; max-w-xl; margin: 0 auto;">
              <h1>Password Reset Request</h1>
              <p>Hi ${user.name},</p>
              <p>We received a request to reset your password. Click the link below to choose a new one:</p>
              <p><a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 6px;">Reset Password</a></p>
              <p>If you didn't request this, you can safely ignore this email.</p>
            </div>
          `,
        });
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // 1 day
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    rateLimit: {
      enabled: true,
      window: 10,  // 10-second window
      max: 10,     // max 10 requests per window
      storage: 'memory', // NOTE: not sure this will work with edge worker
    },
  })
}

export type Auth = ReturnType<typeof createAuth>

