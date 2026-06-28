# RootCamp: Bringing Interactive Linux Learning to the Browser

<div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 1.5rem; margin-bottom: 3rem;">
  <a class="VPButton VPButton--brand" href="#" style="text-decoration: none;">Launch Live Demo</a>
  <a class="VPButton VPButton--alt" href="https://github.com/abhinav-prajapati/rootcamp" target="_blank" style="text-decoration: none;">View Source Code</a>
</div>

---

## Executive Summary

Teaching technical skills like Linux command-line operations has traditionally relied on one of two flawed methods: forcing users to risk breaking their own local machines, or maintaining massively expensive, latency-prone remote servers to host containerized sandboxes for every student.

**RootCamp** is a browser-native, interactive technical education platform that eliminates both problems. 

By leveraging **WebAssembly (WASM)** and the `v86` emulation engine, RootCamp boots a complete Alpine Linux kernel directly inside the user's browser in under 300 milliseconds. It delivers a real-time, interactive terminal learning experience with zero server-side compute costs, zero network latency for keystrokes, and absolute zero risk of sandbox escape vulnerabilities.

### The Impact & Engineering Highlights

*   **Shift-Left Virtualization:** By shifting the OS execution layer entirely to the client's hardware via an isolated Web Worker, backend infrastructure overhead is effectively reduced to zero. 
*   **Sub-Millisecond Feedback Loop:** Keystrokes are processed locally through WebAssembly rather than traveling over WebSockets to a remote server, ensuring a 60 FPS responsive terminal UI even on poor internet connections.
*   **Client-Side Headless Grading:** A custom deterministic verification engine validates terminal state changes (e.g., file creation, permissions, network configs) directly against the in-memory OS without relying on external grading servers.

---

## The Tech Stack at a Glance

RootCamp is built as a highly decoupled monorepo managed by **Turborepo**, separating the edge-native backend from the WebAssembly-powered frontend.

<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-top: 2rem;">
  <div style="padding: 1.5rem; border: 1px solid var(--vp-c-divider); border-radius: 8px; background-color: var(--vp-c-bg-soft);">
    <h3 style="margin-top: 0; margin-bottom: 1rem; border-bottom: 1px solid var(--vp-c-divider); padding-bottom: 0.5rem; font-size: 1.125rem; font-weight: 600;">Frontend & Virtualization</h3>
    <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.5rem;">
      <li><Badge type="info" text="React + Vite" /> Optimized SPA bundle.</li>
      <li><Badge type="info" text="v86 (WASM)" /> x86 emulation engine.</li>
      <li><Badge type="info" text="Web Workers" /> Off-main-thread execution.</li>
      <li><Badge type="info" text="Zustand" /> High-performance state syncing.</li>
      <li><Badge type="info" text="Tailwind + Shadcn" /> Accessible design system.</li>
    </ul>
  </div>

  <div style="padding: 1.5rem; border: 1px solid var(--vp-c-divider); border-radius: 8px; background-color: var(--vp-c-bg-soft);">
    <h3 style="margin-top: 0; margin-bottom: 1rem; border-bottom: 1px solid var(--vp-c-divider); padding-bottom: 0.5rem; font-size: 1.125rem; font-weight: 600;">Edge Backend & Data</h3>
    <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.5rem;">
      <li><Badge type="info" text="Cloudflare Workers" /> Edge-native API routing.</li>
      <li><Badge type="info" text="Supabase (PG)" /> Primary datastore.</li>
      <li><Badge type="info" text="Drizzle ORM" /> Type-safe database schemas.</li>
      <li><Badge type="info" text="Better-Auth" /> Secure authentication layer.</li>
      <li><Badge type="info" text="CASL" /> Granular Role-Based Access Control.</li>
    </ul>
  </div>
</div>
