# Chapter 3: High-Level System Architecture

To ensure RootCamp remains scalable, maintainable, and highly performant, the system is architected as a decoupled monorepo managed by **Turborepo**. This structure strictly separates the frontend client, the edge-native API, and the shared database schemas into distinct workspaces.

### The Monorepo Workspace

The repository is divided into logical boundaries, ensuring that frontend UI logic never tangles with backend routing or database ORM definitions.

```text
rootcamp/
├── apps/
│   ├── api/          # Cloudflare Workers API Layer (Hono + Drizzle)
│   └── web/          # React SPA Workspace (Vite + WebAssembly + Shadcn UI)
├── packages/
│   └── db/           # Drizzle ORM Schema definitions & CASL abilities
└── turbo.json        # Build orchestration and caching rules
```

- **`apps/web`**: The user-facing frontend. Built with React and Vite, this layer handles all UI rendering, Web Worker orchestration for the emulator, and client-side state management via Zustand and TanStack Query.
- **`apps/api`**: An edge-native backend designed to run on Cloudflare Workers. It provides ultra-low latency REST endpoints for authentication, module fetching, and progress synchronization.
- **`packages/db`**: The single source of truth for the data layer. By isolating the Supabase PostgreSQL schemas and Drizzle ORM models into a shared package, both the API and background workers can maintain strict type safety when interacting with the database.

> 📸 **[GRAPHIC PLACEHOLDER: Architectural Blueprint Matrix]**
>
> *Design Note for this Image: Create a comprehensive system architecture flowchart separated into three vertical columns:*
> 1. *Left (Browser Main Thread): Show the React UI, Zustand State, and TanStack Query.*
> 2. *Center (Browser Web Worker): Show the worker.js boundary containing the v86.wasm engine and Memory Snapshots. Draw bidirectional arrows between the Main Thread and Web Worker labeled "Zero-Copy postMessage".*
> 3. *Right (Edge Infrastructure): Show the Cloudflare Workers API connecting to the Supabase PostgreSQL Database, with standard HTTP/REST arrows pointing back to the Main Thread.*

### The Tri-State Data Flow

The magic of RootCamp lies in how data moves through the system without blocking the user interface. The data flow operates across three distinct execution environments:

#### 1. The Presentation Layer (Browser Main Thread)
When a user types a command into the terminal UI, the React component captures the keystroke. Instead of processing the command or updating a backend server, the main thread instantly dispatches the raw serial character code to a background thread. This ensures the UI remains silky smooth at 60 FPS, regardless of how intensely the virtual OS is calculating data.

#### 2. The Execution Layer (Browser Web Worker)
Running entirely in the background via `worker.js`, the WebAssembly module (`v86.wasm`) receives the serial input. The WASM engine processes the x86 CPU instructions, updates its internal virtual memory, and emits the resulting terminal output string. This output is passed back to the main thread and stored in a Zustand slice, which triggers a surgical React re-render to display the new text.

#### 3. The Persistence Layer (Edge API & Database)
While the user interacts with the terminal, a client-side verification engine quietly monitors the terminal's state. When a user successfully completes a learning task, the frontend fires an asynchronous REST mutation to the `apps/api` Cloudflare Worker. The Worker validates the authentication token via Better-Auth, checks authorization using CASL, and safely commits the progress to the Supabase PostgreSQL database using Drizzle ORM.

This architecture guarantees that the heavy lifting of operating system emulation never interferes with the network logic required to save user progress.
