# Security Advisory & Fix Report: Privilege Escalation via Mass Assignment

- **Date:** 2026-07-10
- **Severity:** High / Critical
- **Affected Component:** Better Auth Configuration ([apps/api/src/auth.ts](../../apps/api/src/auth.ts))
- **Status:** Remediated

---

## 1. Executive Summary

During penetration testing and API review, it was identified that an unauthenticated user could create an administrative account (`role: "admin"`) by supplying arbitrary parameters in the sign-up request body. 

The vulnerability was caused by a **Mass Assignment** flaw in the Better Auth server configuration, where custom user schema fields (`user.additionalFields`) accepted client inputs by default. This issue has been remediated by explicitly setting `input: false` on all server-controlled schema properties.

---

## 2. Technical Vulnerability Details

### Root Cause
Better Auth allows developers to define custom attributes on the `user` table via `user.additionalFields`. By default (`input: true`), Better Auth's sign-up and update endpoints allow client payloads to populate or override any field defined in `additionalFields`.

In `apps/api/src/auth.ts`, the following properties were defined without input restrictions:
- `role`: User role (`"student"`, `"creator"`, `"admin"`)
- `modulesCompleted`: Gamification progress counter
- `totalXp`: Experience points counter

### Exploit Mechanism
An attacker could send a raw HTTP `POST` request to `/api/auth/sign-up/email` with the restricted fields included in the JSON body:

```http
POST /api/auth/sign-up/email HTTP/1.1
Host: localhost:8787
Content-Type: application/json

{
  "email": "attacker@example.com",
  "password": "Password123!",
  "name": "Attacker",
  "role": "admin",
  "totalXp": 999999
}
```

Once the account verified its email address, CASL authorization rules defined in `packages/db/src/ability.ts` evaluated `user.role === 'admin'` and granted full administrative permissions (`can('manage', 'all')`).

---

## 3. Remediation & Code Changes

To prevent client payloads from assigning or modifying sensitive user properties, `input: false` was added to `role`, `modulesCompleted`, and `totalXp` in `apps/api/src/auth.ts`.

### Diff of Fix

```diff
     user: {
       additionalFields: {
         role: {
           type: "string",
           required: false,
           defaultValue: "student",
+          input: false,
         },
         modulesCompleted: {
           type: "number",
           required: false,
           defaultValue: 0,
+          input: false,
         },
         totalXp: {
           type: "number",
           required: false,
           defaultValue: 0,
+          input: false,
         },
       },
     },
```

---

## 4. Verification & Prevention Best Practices

1. **Payload Stripping:** With `input: false` configured, Better Auth strips any client-supplied values for `role`, `modulesCompleted`, and `totalXp` during account registration or profile updates.
2. **Server-Side Assignment:** Newly registered accounts strictly receive `role: "student"` and `0` for progress metrics. Elevated roles must be assigned programmatically via secure internal server workflows or database migrations.
3. **Continuous Verification:** Future additions to `user.additionalFields` should always evaluate whether `input: false` is required for internal or permission-sensitive attributes.
