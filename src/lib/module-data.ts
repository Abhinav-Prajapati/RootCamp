import type { ModuleData } from './types';

export const modulesData: Record<string, ModuleData> = {
  "files-and-folders": {
    "id": "mod_1777982343144",
    "slug": "files-and-folders",
    "title": "Files and Folders",
    "difficulty": "Easy",
    "type": "GUIDED",
    "tags": ["fs", "navigation"],
    "category": "Linux",
    "xp": "+50 XP",
    "topics": [
      {
        "id": "topic_1777982380600",
        "title": "Navigating the Grid",
        "content": "### The Filesystem Tree\nIn Linux, there are no drive letters (like `C:` or `D:`). Everything is organized in a single unified tree starting at the root, denoted by a single forward slash `/`. \n\nAs an operative, you need to know how to move through this tree and inspect your surroundings.\n\n### Core Navigation Commands\n\n1. **`pwd` (Print Working Directory)**\nAlways know your coordinates. Running this prints your exact current location in the system.\n```bash\n$ pwd\n/root\n```\n\n2. **`ls` (List)**\nScans the current directory and lists its contents.\n*   `ls` : Standard listing.\n*   `ls -l` : Long format (shows permissions, owners, and file sizes).\n*   `ls -a` : Shows hidden files (files starting with a dot, like `.bashrc`).\n\n3. **`cd` (Change Directory)**\nMoves you to a new location.\n*   `cd /var/log` : Move to a specific absolute path.\n*   `cd ..` : Move up one directory level.\n*   `cd ~` : Return to your home base.\n\n4. **`mkdir` and `touch`**\n*   `mkdir <name>` creates a new directory.\n*   `touch <name>` creates an empty file (or updates the timestamp of an existing one).",
        "task": {
          "id": "task_create_evidence",
          "title": "Secure the Evidence",
          "description": "__Mission Objective:__ Create a directory named `evidence` in your current location. Inside that directory, create an empty file named `clue.txt`.",
          "verifyCommand": "[ -f evidence/clue.txt ] && echo '@@GRADER@@{\\\"id\\\":\\\"task_create_evidence\\\",\\\"status\\\":\\\"passed\\\"}' || echo '@@GRADER@@{\\\"id\\\":\\\"task_create_evidence\\\",\\\"status\\\":\\\"failed\\\"}'\\n",
          "status": "pending"
        }
      }
    ]
  }
};