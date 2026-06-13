# RootCamp Pre-Hosting Security & Production Report

**Date:** June 13, 2026
**Project:** RootCamp - Linux Learning Platform

---

## CRITICAL - Must Fix Before Hosting

### 1. IDOR (Insecure Direct Object Reference) in API Functions

Multiple API functions accept `userId` as a parameter from the client without validating it matches the authenticated user. A malicious user could access or modify other users' data.

**Affected Files:**
- `src/features/profile/api/get-user-profile.ts:10`
- `src/features/profile/api/update-profile-name.ts:14`
- `src/features/profile/api/upload-profile-picture.ts:33`
- `src/features/profile/api/increment-user-xp.ts:12`
- `src/features/modules/api/get-topic-progress.ts:9`
- `src/features/modules/api/get-user-progress.ts:9`
- `src/features/modules/api/save-user-progress.ts:16`
- `src/features/modules/api/complete-topic.ts:13`

**Fix:** Modify RPC functions to use `auth.uid()` internally instead of accepting `user_id` as parameter:
```typescript
// Instead of: increment_user_xp(p_user_id UUID, p_task_id TEXT)
// Use: increment_user_xp(p_task_id TEXT) and derive user_id from auth.uid()
```

### 2. CTF Flags Publicly Visible

**File:** `supabase/migrations/20260525000000_add_ctf_fields_to_tasks.sql`

The `ctf_flag` column in the `tasks` table may be publicly readable via the existing "Anyone can read tasks" policy. This defeats the entire purpose of CTF challenges.

**Fix:** Create a row-level policy to restrict access to `ctf_flag` column, or verify CTF flags server-side only.

### 3. Empty Catch Block Silently Swallowing Errors

**File:** `src/components/terminal/V86Terminal.tsx:80`

```typescript
catch { }  // Errors silently swallowed - no logging or user notification
```

**Fix:** Log errors and show user-friendly error message.

### 4. Unhandled Promise Rejection

**File:** `src/providers/auth.tsx:68`

```typescript
supabase.auth.getSession().then(...)  // Missing .catch() handler
```

**Fix:** Add `.catch()` to handle rejection.

---

## HIGH PRIORITY - Security

### 5. Weak Password Minimum Length

**File:** `supabase/config.toml:177`

```toml
minimum_password_length = 6
```

**Required:** Change to at least `8` (recommended `12+`).

### 6. Supabase Keys in .env - Ensure Rotation Plan

**File:** `.env`

```env
VITE_SUPABASE_URL=https://ybnullnqfaeathomapln.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_uscZAgd0uWoVFAxVJDuUWw_8ESXhxos
```

While these are intentionally public (anon key), ensure:
- [ ] Keys are rotated before production if shared externally
- [ ] Row Level Security (RLS) is enabled on ALL tables (verified - appears good)
- [ ] Supabase dashboard has alerts configured

---

## MEDIUM PRIORITY - Supabase Configuration Before Hosting

### 7. Required config.toml Changes

**File:** `supabase/config.toml`

| Setting | Current | Required for Production |
|---------|---------|------------------------|
| `site_url` | `"http://127.0.0.1:3000"` | Your production domain (e.g., `"https://rootcamp.dev"`) |
| `additional_redirect_urls` | `["https://127.0.0.1:3000"]` | Production domain(s) |
| `api.tls.enabled` | `false` | `true` for production |

### 8. Database Network Restrictions

**File:** `supabase/config.toml:67-75`

```toml
[db.network_restrictions]
enabled = false
```

**Recommendation:** Enable and restrict to your server IPs for production.

---

## MEDIUM PRIORITY - Code Quality

### 9. No React ErrorBoundary

The application has no error boundary. Unhandled component errors will crash the entire app.

**Fix:** Implement an ErrorBoundary component to gracefully handle React errors.

### 10. No User-Facing Error Notifications

Error handling uses `console.error` throughout. Users never see error feedback.

**Note:** Comment in `src/lib/react-query.ts:10-14` suggests using a toast library like Sonner - consider implementing this before production.

### 11. ESLint Strict Type Rules Disabled

**File:** `eslint.config.js:31-38`

Multiple TypeScript safety rules are set to `'warn'` instead of `'error'`:
- `no-explicit-any`
- `no-unsafe-assignment`
- `no-unsafe-member-access`
- `no-unsafe-call`
- `no-unsafe-argument`
- `no-unsafe-return`
- `no-floating-promises`
- `no-misused-promises`

**Recommendation:** Enable these as errors before production for better type safety.

### 12. Multiple `as any` Unsafe Casts

- `src/features/modules/list/hooks/use-modules-list.ts:45`
- `src/features/modules/editor/components/topic-editor.tsx:240`
- `src/features/profile/api/increment-user-xp.ts:18`

---

## LOW PRIORITY - Suggestions

### 13. Missing Security Headers

**File:** `index.html`

Consider adding:
- Content-Security-Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy

Use a Vite plugin like `vite-plugin-security-headers` or add meta tags.

### 14. Console.log Statements in Production Code

Multiple `console.error` and `console.warn` calls exist for error handling. For cleaner production logs, consider using a proper logging solution.

### 15. Hardcoded GitHub URL

**File:** `src/features/landing-page/routes/landing-route.tsx:147`

`https://github.com/Abhinav-Prajapati` could be moved to environment variable, but low priority.

---

## Supabase Dashboard Checklist Before Hosting

1. **Authentication > Providers > Email**
   - [ ] Verify sites URL is production domain
   - [ ] Add production redirect URLs
   - [ ] Enable SMTP for real email verification (currently may be in demo mode)

2. **Authentication > Users**
   - [ ] Review any test users and clean up

3. **Database > Roles**
   - [ ] Verify `authenticated` role has proper grants
   - [ ] Verify `anon` role only has public read access

4. **Storage**
   - [ ] Verify avatars bucket policies
   - [ ] Set up CDN if using Supabase Storage Pro

5. **Project Settings > API**
   - [ ] Keep `service_role` key secret (server-side only)
   - [ ] Consider rotating anon key if leaked

6. **RLS Policies**
   - [ ] Double-check all tables have appropriate RLS policies
   - [ ] Test each role (anon, authenticated, editor, admin) access patterns

---

## Summary

| Priority | Count | Issues |
|----------|-------|--------|
| Critical | 4 | IDOR, CTF flags exposure, empty catch, unhandled promise |
| High | 2 | Weak password, Supabase key management |
| Medium | 6 | config.toml changes, ErrorBoundary, error notifications, ESLint, unsafe casts |
| Low | 3 | Security headers, console logs, hardcoded URL |

**Recommended First Actions:**
1. Fix IDOR vulnerabilities in API functions
2. Add `auth.uid()` usage to RPC functions instead of client-provided userId
3. Hide CTF flags from public SELECT
4. Increase password minimum to 8+
5. Update config.toml with production URLs
6. Implement ErrorBoundary