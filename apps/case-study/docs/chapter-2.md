# Chapter 2: The Core Problem

## The Core Problem: Why Build RootCamp?

Teaching and learning Linux command-line skills requires a safe sandbox. If a beginner makes a mistake and types a destructive command on their own operating system, the results can be catastrophic. 

To solve this, the EdTech industry traditionally relies on **Server-Side Remote Execution**.

### The Status Quo: Server-Side Sandboxing

In a standard technical learning platform, the architecture looks like this: when a user clicks "Start Lab," the backend provisions a dedicated Docker container or lightweight Virtual Machine (VM) on a cloud provider. The browser then connects to this container via a WebSocket or SSH pipeline, sending keystrokes and receiving terminal output frames.

While functional, this traditional architecture introduces three massive engineering bottlenecks:

#### 1. Astronomical Infrastructure Overhead
Server compute costs scale linearly with user concurrency. If 10,000 students log in to practice simultaneously, the backend must dynamically provision, orchestrate, and maintain 10,000 active Linux containers. This intense infrastructure requirement makes offering free, high-quality technical education financially unsustainable for independent developers or small startups.

#### 2. Sandbox Escape Vulnerabilities
Allowing untrusted users to execute arbitrary bash commands on your infrastructure is a security nightmare. It requires highly complex, multi-tenant kernel sandboxing, strict network isolation (VPCs), and constant monitoring to prevent container escapes, cryptomining, or outbound DDoS attacks originating from your servers.

#### 3. High Latency UX (The "Input Lag")
Because every single keystroke must travel over the network to the server and back before it is painted on the user's screen, users on poor or unstable connections experience extreme input lag. Typing in the terminal feels disconnected, sluggish, and frustrating.

---

### The RootCamp Thesis: "Shift-Left" Virtualization

RootCamp flips this architectural paradigm on its head to solve all three bottlenecks simultaneously. 

Instead of hosting the execution environment on remote servers, RootCamp **shifts the virtualization entirely to the edge—specifically, directly into the user's web browser.** 

By leveraging WebAssembly (WASM), RootCamp converts the client's own hardware into the execution server. The browser downloads a micro-Linux OS payload once, boots the kernel locally using the `v86` emulator, and runs all subsequent terminal commands directly against the client's CPU and RAM.

#### The Architectural Paradigm Shift

To visualize the impact of this decision, here is how RootCamp compares to industry-standard remote environments:

| Metric | Traditional Remote Execution | RootCamp (Browser-Native) |
| :--- | :--- | :--- |
| **Compute Cost** | High (Scales per active user session) | **Zero** (Client provides the compute) |
| **Keystroke Latency** | Network-dependent (50ms - 300ms) | **Sub-1ms** (Local memory execution) |
| **Security Risk** | High (Requires strict network/kernel isolation) | **None** (Isolated within the browser sandbox) |
| **Offline Capability** | Impossible (Requires persistent WebSocket) | **Supported** (Fully functional offline post-load) |

> **The Result:** RootCamp is an interactive learning platform capable of scaling to millions of concurrent learners with server bills that look like a static blog, all while delivering a snappier, inherently secure user experience.
