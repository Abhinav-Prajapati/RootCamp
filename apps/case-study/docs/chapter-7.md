# Chapter 7: The Course Builder (Authoring Experience)

A technical education platform is only as good as its content. However, authoring interactive terminal courses is notoriously difficult. Creators usually have to juggle writing markdown for instructions, configuring Dockerfiles for the environment, and writing isolated bash scripts for grading.

To solve this, RootCamp includes a purpose-built **Course Editor Dashboard** (`course-editor-dashboard.tsx`) that unifies content creation, environment configuration, and task validation into a single, seamless authoring experience.

### Unified Content Management

The platform's authoring environment allows educators to construct complete lab environments without leaving the browser. The data model is strictly hierarchical: **Modules** contain **Topics**, and Topics contain interactive **Tasks**.

When an author creates a new task, they aren't just writing text; they are actively configuring the WebAssembly environment constraints and the client-side grader.

#### The Task Editor Lifecycle

1.  **Instruction Authoring:** Authors write standard Markdown (rendered via `markdown-renderer.tsx`) to explain the concepts to the user.
2.  **Validation Configuration:** Using the `task-settings-panel.tsx`, the author defines the `assertionCommand` (the hidden shell command used to check the state) and the `expectedOutputRegex` (the pattern required to pass).
3.  **Live Preview:** Because the execution environment runs entirely in the browser, the authoring tool features a live v86 terminal preview. Authors can test their assertion commands in real-time against the virtual file system before publishing the module.

### Data Portability and Schema

By keeping the execution client-side and eliminating remote server configurations, a RootCamp course becomes incredibly portable. All the necessary data to run a full Linux lab—the text, the grading logic, and the metadata—is bundled into a clean JSON structure that maps directly to the Drizzle ORM schema.

```json
// Example of an authored task payload ready for the API
{
  "topicId": "uuid-v4-topic-123",
  "title": "Configuring SSH Keys",
  "instructions": "Generate an ed25519 SSH key in the default directory with no passphrase.",
  "points": 25,
  "graderConfig": {
    "assertionCommand": "ls -la ~/.ssh/id_ed25519.pub",
    "expectedOutputRegex": "^-rw-r--r--.*id_ed25519\\.pub$"
  }
}
```

### 📸 Interactive Dashboard Mockup

Below is a representation of the RootCamp Course Builder interface. Notice how the author can toggle between writing the curriculum and configuring the hidden grader scripts.

<!-- DEVELOPER NOTE: This HTML mocks the visual layout of the Shadcn Tabs component for the VitePress static site context -->
<div style="border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; margin: 2rem 0; background: var(--vp-c-bg-soft);">
  <div style="display: flex; border-bottom: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-mute); overflow-x: auto;">
    <div style="padding: 0.75rem 1.5rem; border-bottom: 2px solid var(--vp-c-brand-1); font-weight: 600; color: var(--vp-c-text-1); cursor: default; white-space: nowrap;">Task Validation Config</div>
    <div style="padding: 0.75rem 1.5rem; color: var(--vp-c-text-2); cursor: default; white-space: nowrap;">Markdown Content</div>
    <div style="padding: 0.75rem 1.5rem; color: var(--vp-c-text-2); cursor: default; white-space: nowrap;">Live Terminal Preview</div>
  </div>
  
  <div style="padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem;">
    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
      <label style="font-size: 0.875rem; font-weight: 500; color: var(--vp-c-text-1);">Assertion Command (Hidden Execution)</label>
      <input type="text" value="stat -c '%a %n' /var/www/html/index.html" readonly style="font-family: monospace; font-size: 0.875rem; padding: 0.75rem; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); width: 100%;" />
    </div>
    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
      <label style="font-size: 0.875rem; font-weight: 500; color: var(--vp-c-text-1);">Expected Output (Regex Match)</label>
      <input type="text" value="^644 /var/www/html/index\.html$" readonly style="font-family: monospace; font-size: 0.875rem; padding: 0.75rem; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: #10b981; width: 100%;" />
    </div>
  </div>
</div>

By building this internal tooling alongside the core application, RootCamp transforms from a simple coding sandbox into a scalable, multi-tenant EdTech platform ready for third-party instructors.
