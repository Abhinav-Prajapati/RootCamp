# Welcome to the Terminal

Welcome to RootCamp! If you have never used Linux or a terminal before, staring at a blank black screen can feel incredibly intimidating. 

It is important to know that the terminal is simply a way to have a direct, text-based conversation with your computer, rather than pointing and clicking with a mouse. By the end of this module, you will realize that the terminal is just a powerful, logical workspace.

```image
src: https://images.unsplash.com/photo-1629654297299-c8506221ca97?q=80&w=1000&auto=format&fit=crop
alt: RootCamp Terminal
caption: Welcome to the terminal. Stare into the matrix and unlock command-line superpowers.
aspect: 16/9
width: 800
```

```callout
type: tip
The terminal is not just for experts — it's for anyone who wants more control, speed, and power.
```

## Why Use the Terminal?

While graphical interfaces are great for many tasks, the terminal gives you superpowers.

```cards
- icon: rocket
  title: Speed & Efficiency
  text: Execute tasks faster with simple commands and shortcuts.
  color: blue
- icon: lock
  title: Power & Control
  text: Manage your system, configure services, and automate workflows.
  color: green
- icon: terminal
  title: Remote Access
  text: Connect to servers and manage systems from anywhere.
  color: purple
- icon: code
  title: Essential for DevOps
  text: A must-have skill for developers, sysadmins, and security professionals.
  color: orange
```

---

# Topic 1: Staring at the Prompt (First Terminal Steps)

Before we discuss the theory, let's get our hands dirty and give you a quick glimpse of how the terminal actually responds. 

### Try This Right Now!
Go to the active terminal on your screen, type the following command exactly as written, and press **Enter**:

`echo "Hello World"`

Congratulations! You just executed your very first Linux command. You told the shell to print (or "echo") the words `"Hello World"` back to you. The black screen suddenly came alive because it followed your exact instruction.

Now look closely at the line where you typed that command. Before your text, you will see a line of characters that looks something like this:

`titan@rootcamp:~$`

This line of text is called the **prompt**. It is not random gibberish. It is your GPS. It tells you exactly who you are, what host machine you are on, and where you are standing:
- `titan`: Your current user account.
- `rootcamp`: The name of the server/computer you are logged into.
- `~`: A shortcut character representing your personal **Home Directory** (where your files live).
- `$`: The standard prompt symbol indicating you are a normal user (a `#` symbol means you are a superuser).

## Anatomy of a Command

Every statement you type in a terminal acts as a direct instruction to the shell (the command interpreter). These instructions follow a structured syntax:

`command [options] [arguments]`

Let's dissect the command you just ran:
- **Command**: The program you want to execute (`echo`).
- **Options (Flags)**: Extra parameters prefixed with a dash `-` to modify how the command behaves (e.g., `-n` tells echo not to print a trailing newline).
- **Arguments**: The target you want the command to act upon (`"Hello World"`).

```callout
type: key-takeaway
icon: star
title: Keep in Mind
Linux is strictly case-sensitive. To the shell, `pwd`, `Pwd`, and `PWD` are completely different! Always type commands in lowercase unless told otherwise.
```

## Activity 1: Your First Inspection
Let's make sure the computer is listening to you. Run these simple command lines in your active terminal:
1. **Who are you?** Type `whoami` and press **Enter**. The screen will print your current user name.
2. **Where are you?** Type `pwd` (Print Working Directory) and press **Enter**. It will show `/home/titan` or whichever folder you are in.
3. **What is this machine running?** Type `uname -a` and press **Enter** to see the underlying Linux kernel and system architecture details.

---

### Task 1.1: Creating Your First Identity Card
* **Difficulty**: Introductory
* **XP Reward**: 50 XP
* **Description**: Create your first file in the filesystem to record your system parameters. Use the `echo` command along with the redirect operator `>` to write a single line containing your active username and the kernel release into a new file called `identity.txt` in your home directory.
* **Instructions**:
  1. Find your current username using `whoami`.
  2. Find your kernel version using `uname -r`.
  3. Combine them and write them to a file: `echo "$(whoami) $(uname -r)" > ~/identity.txt`.
* **Verification Command**: `test -f ~/identity.txt && cat ~/identity.txt | grep -E "^[a-zA-Z0-9_-]+ [0-9]+\.[0-9]+"`

---

# Topic 2: The Anatomy of the Tree

Unlike Windows, which breaks storage into drive letters like `C:\` or `D:\`, Linux organizes everything into a single, unified, upside-down tree structure. Everything—including files, hard drives, networks, and configurations—starts at the very top, known as the **root** directory, represented by a single forward slash `/`.

```concepts
- icon: folder
  title: The Root Directory (/)
  text: The ultimate base of the upside-down tree structure. Every file lives under it.
- icon: file-text
  title: Case Sensitive
  text: "File.txt" and "file.txt" are entirely different files in the filesystem.
- icon: terminal
  title: Everything is structured
  text: Each directory has a specific system purpose designed for stability and security.
```

Here is a map of the essential directories you will interact with the most:

| Directory | Purpose |
| :--- | :--- |
| **`/`** | **The Root**: The absolute origin of the filesystem tree. |
| **`/bin`** | **User Binaries**: Contains essential standard commands like `ls`, `cd`, and `cat`. |
| **`/etc`** | **System Configuration**: Holds files that control how system settings and programs behave. |
| **`/home`** | **User Homes**: Personal workspace folders for normal users (e.g. `/home/titan`). |
| **`/var`** | **Variable Data**: Storage for changing files, such as database states and system logs. |
| **`/tmp`** | **Temporary Storage**: A scratchpad for system files. Wiped entirely when the machine reboots. |

## Activity 2: Directory Audits
Let's see what is inside these core directories:
1. **Audit the Root**: Type `ls /` and press **Enter** to see the system directories.
2. **Audit Configuration Folder**: Type `ls /etc` and press **Enter** to explore where all settings are kept.

---

### Task 2.1: The System Map Explorer
* **Difficulty**: Introductory
* **XP Reward**: 75 XP
* **Description**: Verify the location of key system configuration files. Locate the system `hosts` configuration file inside `/etc` and write its absolute path to a text file named `config_path.txt` in your home folder.
* **Instructions**:
  1. Identify where the standard hosts file lives (usually `/etc/hosts`).
  2. Create a file in your home folder by running: `echo "/etc/hosts" > ~/config_path.txt`.
* **Verification Command**: `test -f ~/config_path.txt && grep -x "/etc/hosts" ~/config_path.txt`

---

# Topic 3: Navigating the Maze (Paths & Shortcuts)

Now that you know the layout of the tree, you need to know how to give your shell precise directions. There are two ways to target a file or directory:

- **Absolute Path**: The full, complete address starting from the root `/`. It is the undeniable location of a file regardless of where you currently are (e.g., `/var/log/syslog`).
- **Relative Path**: A path that starts relative to where you are standing right now. It uses relative helpers:
  - **`.`** (dot): Represents your **current directory**.
  - **`..`** (double dot): Represents your **parent directory** (one level up).
  - **`~`** (tilde): Represents your **home directory**.
  - **`-`** (dash): Represents your **previous directory**.

```layout
:::col{7}

### Crucial Navigation Commands

To change your working directory, use the `cd` (Change Directory) command:
- `cd /etc`: Jumps straight to `/etc` using an absolute path.
- `cd ..`: Moves up one directory level.
- `cd ~/Documents`: Navigates to the `Documents` directory inside your Home folder.
- `cd -`: Jumps back to the previous directory you were working in.

To view the files in your current location:
- `ls`: List files in the current folder.
- `ls -a`: List all files (including hidden files that start with `.`).
- `ls -lh`: List files with detailed information (size, permissions, date) in human-readable format.

:::col{5}

```callout
type: tip
icon: compass
title: Navigation Pro-Tip
If you ever get lost in the deep folders of a Linux filesystem, simply type `cd` and press **Enter** to be whisked straight back home!
```
```

## Activity 3: Navigation Gymnastics
Practice using relative and absolute paths in your terminal:
1. **Jump to Settings**: Type `cd /etc` and check where you are by running `pwd`.
2. **Move Upward**: Type `cd ..` to go one level up. If you check `pwd`, you will see you are now at the root `/`!
3. **Go Home**: Type `cd ~` (or just `cd`) to return home.

---

### Task 3.1: The Multi-Level Maze Runner
* **Difficulty**: Challenging
* **XP Reward**: 100 XP
* **Description**: Test your command-line navigation and directory reference skills.
  1. Jump directly from your home directory to the `/etc/default` folder.
  2. From inside `/etc/default`, execute a single navigation command using **only relative paths** (relative path markers `..`) to jump into the system's log folder `/var/log`.
  3. Save the relative path parameter you used (the path itself, not the `cd` command, e.g. `../../var/log`) to a file named `nav_shortcut.txt` in your home folder.
* **Instructions**:
  1. Navigate to `/etc/default` with `cd /etc/default`.
  2. Map out how to go to `/var/log` relative to where you are. Up two levels (`../..`) gets you to root `/`, then enter `var/log`. Thus, the relative path is `../../var/log`.
  3. Write it down: `echo "../../var/log" > ~/nav_shortcut.txt`.
* **Verification Command**: `test -f ~/nav_shortcut.txt && (grep -E "\.\./\.\./var/log" ~/nav_shortcut.txt || grep -E "cd\s+\.\./\.\./var/log" ~/nav_shortcut.txt)`

---

# Topic 4: The Core Philosophy (Everything is a File)

In Linux, the boundary between hardware and software is intentionally blurred. 

📄 **Everything Is a File**: In Linux, devices, settings, memory, and running programs are all represented as standard text files in virtual filesystems (like `/proc` and `/sys`). Even your CPU, active memory, and virtual hardware details are exposed as text documents that you can read!

```concepts
- icon: cpu
  title: Reading Hardware
  text: In Linux, you don't need complex tools to inspect a CPU; you just view `/proc/cpuinfo` as a text file.
- icon: settings
  title: Modifying Settings
  text: Changing kernel configuration options can be as simple as writing new text values to system files.
- icon: hard-drive
  title: Storage Nodes
  text: Physical storage drives like `/dev/sda` are treated as raw file streams in the directory tree.
```

Because hardware and system states are text files, standard commands like `cat` (concatenate/print) can query your system's core directly.

## Activity 4: Inspecting Virtual Filesystems
Let's query your virtual hardware directly using standard commands:
1. **OS Brand**: Type `cat /etc/os-release` and press **Enter** to see the distribution information.
2. **CPU Specs**: Type `cat /proc/cpuinfo` and press **Enter** to read details about the CPU processors running your environment.
3. **Kernel Version**: Type `cat /proc/version` and press **Enter** to see the exact Linux kernel build details.

---

### Task 4.1: The Hardware Auditor
* **Difficulty**: Challenging
* **XP Reward**: 100 XP
* **Description**: Query the system's memory specs directly from the virtual filesystem. Extract the first three lines of the `/proc/meminfo` file (which show physical memory, free space, and available memory) and save them into a new file named `mem_audit.txt` in your home folder.
* **Instructions**:
  1. Read the virtual hardware memory file `/proc/meminfo`.
  2. Use a command line utility (like `head`) to pull exactly the first 3 lines.
  3. Redirect that output to a file: `head -n 3 /proc/meminfo > ~/mem_audit.txt`.
* **Verification Command**: `test -f ~/mem_audit.txt && wc -l < ~/mem_audit.txt | grep -q "3" && grep -q "MemTotal" ~/mem_audit.txt`

---

# Topic 5: Reading and Wrangling Text

You know how to find and navigate to files; now you need to read them safely. Opening a system configuration file in a full text editor (like `nano`, `vim`, or `emacs`) just to read its contents is dangerous and slow. You might make accidental keystrokes, modify system settings, or hit keyboard shortcuts that trigger modifications.

Linux provides specialized tools to view text safely without risk of modification:

- **`cat`**: Dumps the entire contents of a file directly onto the screen. Great for small files.
- **`less`**: Opens a file inside an interactive, scrollable text viewer. You can navigate line-by-line using your arrow keys. (Press **`q`** to quit the viewer!).
- **`head`**: Displays only the first 10 lines of a file (use `-n` followed by a number to adjust).
- **`tail`**: Displays only the last 10 lines of a file. Incredibly useful for inspecting recent additions to system error logs.

```callout
type: tip
icon: lightbulb
title: Real-Time Log Watching
Sysadmins monitor live events by running `tail -f /var/log/syslog`. The `-f` flag stands for "follow," meaning any new logs written to the file instantly stream onto the screen!
```

## Activity 5: Text Peeking
1. **Peek Top Accounts**: Type `head -n 5 /etc/passwd` to view the first 5 records of the system's user database.
2. **Scroll Safely**: Type `less /etc/services` to inspect a large database of port numbers. Scroll down with your arrow keys, then press **`q`** to return to your prompt.
3. **Peek Recent Events**: Type `tail -n 5 /etc/passwd` to inspect the last 5 records of the system accounts.

---

### Task 5.1: The Log Diagnostician
* **Difficulty**: Challenging
* **XP Reward**: 100 XP
* **Description**: A simulated critical error occurred in a log file. You need to inspect the final events of a large system log file without overloading the shell. Find the last 8 lines of `/var/log/dpkg.log` (a system log file) and output them to a report.
* **Instructions**:
  1. Inspect the last few lines of `/var/log/dpkg.log` using the `tail` command.
  2. Extract exactly the last 8 lines of `/var/log/dpkg.log`.
  3. Write these last 8 lines into a file named `log_diagnosis.txt` in your home directory. (Hint: `tail -n 8 /var/log/dpkg.log > ~/log_diagnosis.txt`).
* **Verification Command**: `test -f ~/log_diagnosis.txt && wc -l < ~/log_diagnosis.txt | grep -q "8"`

---

# Topic 6: A Teaser on File Permissions

Linux is a multi-user operating system designed with security at its core. Every file and directory on your system carries strict access rules called **Permissions**.

When you type `ls -la` (which lists all files in long format), the left-most column displays a cryptic string of characters looking something like `-rwxr-xr--`.

This represents the security configuration:
- The first character represents the type: **`-`** for a regular file, or **`d`** for a directory.
- The next 9 characters represent three sets of permissions:
  1. **User (Owner)**: The user account that owns the file.
  2. **Group**: The user group assigned to the file.
  3. **Others (World)**: Anyone else on the system.
- Permissions consist of:
  - **`r`** (Read): Permission to open and read the file.
  - **`w`** (Write): Permission to edit or delete the file.
  - **`x`** (Execute): Permission to run the file (like a program or script).

If you ever attempt to read or run a file and receive a harsh **`Permission Denied`** error, it means the filesystem is doing its job to protect the operating system from unauthorized changes!

```callout
type: warning
icon: lock
title: Locked Settings
The file `/etc/shadow` contains encrypted user passwords. Because of this, its permissions are configured so that ONLY the superuser (`root`) can read it. Normal users cannot access it.
```

## Activity 6: Permission Audits
1. **Audit Current Directory**: Type `ls -la` in your home folder. Identify which files are directories (starting with `d`) and which are regular files (starting with `-`).
2. **Inspect The Vault**: Type `ls -l /etc/shadow` and look at the permissions. You'll notice standard users have absolutely no read or write rights.
3. **Attempt Unauthorized Entry**: Type `cat /etc/shadow`. Observe how the system immediately blocks you with `Permission Denied`.

---

### Task 6.1: The Permission Auditor
* **Difficulty**: Challenging
* **XP Reward**: 120 XP
* **Description**: Create a highly confidential document in your system and configure its permissions so that ONLY you can read and write to it. Normal groups and others must have absolutely no access to read, write, or execute it.
* **Instructions**:
  1. Create a file named `classified.txt` in your home directory containing the text "TOP SECRET".
  2. Change its permissions using the `chmod` command so only you can read and write it, and groups and others have no access (represented by permissions `-rw-------` or numeric code `600`).
  3. Command hint: `chmod 600 ~/classified.txt`.
  4. Verify the permissions using `ls -l ~/classified.txt`.
* **Verification Command**: `test -f ~/classified.txt && stat -c "%a" ~/classified.txt | grep -x "600"`
