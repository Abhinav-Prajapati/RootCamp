Building a custom Linux environment that boots instantly in a web browser requires cutting away all the fat. Standard disk images are too slow and bulky. The solution is compiling a sub-20MB 32-bit kernel with an embedded `initramfs` using Buildroot.

This guide covers everything from setting up an isolated Docker build environment to configuring a dual-terminal split-privilege setup—perfect for a browser-based learning platform where students need a safe UI while background scripts handle grading.

---

### Step 1: The Docker Build Environment

Buildroot is notoriously picky about its host environment. It refuses to run as root and requires specific dependencies. To keep things clean, use this `Dockerfile` to create an isolated Ubuntu 22.04 build container.

```dockerfile
FROM ubuntu:22.04

# Prevent timezone and keyboard prompts during installation
ENV DEBIAN_FRONTEND=noninteractive

# Install all official Buildroot dependencies (including the legacy ncurses it wants)
RUN apt-get update -y && apt-get install -y \
    build-essential \
    bash \
    bc \
    binutils \
    bzip2 \
    cpio \
    g++ \
    gcc \
    git \
    gzip \
    make \
    patch \
    perl \
    python3 \
    rsync \
    sed \
    tar \
    unzip \
    wget \
    pkg-config \
    libncurses5-dev \
    libncursesw5-dev \
    locales \
    file \
    && rm -rf /var/lib/apt/lists/*

# Buildroot strongly prefers a UTF-8 locale
RUN locale-gen en_US.utf8
ENV LANG=en_US.UTF-8
ENV LC_ALL=en_US.UTF-8

# Buildroot refuses to build as root, so we create a standard user
RUN useradd -m -s /bin/bash builder

USER builder
WORKDIR /home/builder/workspace

```

Build and run this container, mapping your local workspace so you can extract the final image later. Download the Buildroot tarball, extract it, and `cd` into the directory to start configuring.

---

### Step 2: Core Buildroot Configuration

Run `make menuconfig` to set the architectural foundation.

We need to target `i486` (which v86 emulates flawlessly) and use the `musl` C library to keep the binary size tiny. To save massive amounts of compile time, we will hand Buildroot a URL for a pre-compiled Bootlin toolchain.

**1. Target Architecture**

* **Target Architecture:** `i386`
* **Target Architecture Variant:** `i486`

**2. Toolchain (The Time-Saver)**

* **Toolchain type:** `External toolchain`
* **Toolchain:** `Custom toolchain`
* **Toolchain origin:** `Toolchain to be downloaded and installed`
* **Toolchain URL:** `https://toolchains.bootlin.com/downloads/releases/toolchains/x86-i486/tarballs/x86-i486--musl--stable-2023.11-1.tar.bz2`
* **Toolchain prefix:** `i486-buildroot-linux-musl`
* **External toolchain gcc version:** `12.x`
* **External toolchain kernel headers series:** `5.4.x` (or closest available)
* **External toolchain C library:** `musl`
* **Toolchain has SSP support:** `[*]`

**3. Filesystem (The Magic Single-File Setup)**

* Disable `ext2/3/4 root filesystem`.
* Enable `cpio the root filesystem (for use as an initial RAM filesystem)`.
* **Compression:** `gzip`

**4. Kernel Integration**

* Enable `Linux Kernel`.
* **Defconfig name:** `i386`
* **Kernel binary format:** `bzImage`
* Enable `Needs host OpenSSL` (this prevents a fatal error where the kernel tries to compile the `extract-cert` tool and fails due to missing host crypto libraries).

Once the kernel is enabled, go back to the **Filesystem images** menu. A new option will appear: `[*] initial RAM filesystem linked into linux kernel`. Check this. This bakes the OS directly into the kernel executable.

---

### Step 3: Trimming the Kernel for v86

The default i386 kernel includes drivers for physical hardware we will never see in a web browser. Run `make linux-menuconfig` to strip it down.

* **General Setup:** Check `Optimize for size`.
* **Enable VirtIO:** Go to Device Drivers and ensure `Virtio console`, `Virtio block driver`, and `Virtio network driver` are built-in (`[*]`, not `[M]`).
* **Disable the Fat:** Ruthlessly uncheck physical drivers: `Sound card support`, `USB support`, `Multimedia support`, `Graphics support` (DRM/AGP), `Wireless networking`, and `Bluetooth`.

---

### Step 4: The Split-Privilege Rootfs Overlay

For an interactive platform, a split-privilege architecture is ideal:

* **ttyS0 (COM1):** Visible to the user, automatically logged in as a standard user (`comrade`).
* **ttyS1 (COM2):** Hidden from the UI, automatically logged in as `root` so backend scripts can grade the user's terminal work.

Create an overlay folder in your workspace (`mkdir -p ~/workspace/overlay`).

**1. Auto-login Scripts**
Create two scripts in `~/workspace/overlay/sbin/`:

`autologin-user`:

```bash
#!/bin/sh
exec /bin/login -f comrade

```

`autologin-root`:

```bash
#!/bin/sh
exec /bin/login -f root

```

*Run `chmod +x` on both.*

**2. Custom Inittab**
Create `~/workspace/overlay/etc/inittab`. This overrides default boot behavior, ensuring critical paths are mounted before spawning our dual serial consoles.

```text
# 1. Essential early system mounts
::sysinit:/bin/mount -t proc proc /proc
::sysinit:/bin/mount -o remount,rw /
::sysinit:/bin/mkdir -p /dev/pts /dev/shm
::sysinit:/bin/mount -a

# 2. Apply the system hostname
::sysinit:/bin/hostname -F /etc/hostname

# 3. Start standard network/services
::sysinit:/etc/init.d/rcS

# 4. ttyS0 (COM1): Visible student UI
ttyS0::respawn:/sbin/getty -n -l /sbin/autologin-user -L ttyS0 115200 vt100

# 5. ttyS1 (COM2): Hidden root grading backend
ttyS1::respawn:/sbin/getty -n -l /sbin/autologin-root -L ttyS1 115200 vt100

# 6. Clean shutdown handlers
::ctrlaltdel:/sbin/reboot
::shutdown:/etc/init.d/rcK
::shutdown:/sbin/swapoff -a
::shutdown:/bin/umount -a -r

```

**3. Colored Terminal Prompt**
Create `~/workspace/overlay/etc/profile.d/color_prompt.sh`:

```bash
#!/bin/sh
export PS1='\[\e[1;32m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]\$ '

```

**4. User Table**
Create a file named `users_table.txt` in your main workspace:

```text
comrade  -1  comrade  -1  ""  /home/comrade  /bin/sh  wheel  Student

```

**5. Wire it up in Menuconfig**
Run `make menuconfig` one last time.

* **System hostname:** `rootcamp`
* **Run a getty after boot:** Disable this (our custom inittab handles it).
* **Root filesystem overlay directories:** `~/workspace/overlay`
* **Path to the users tables:** `~/workspace/users_table.txt`
* **Root password:** Set one so students can use `su` if needed.

---

### Step 5: Build and Run

Run `make`. Because you configured the external toolchain, it should compile your entire OS and kernel in just a few minutes.

The resulting file is at `output/images/bzImage`. It should be under 2MB.

**Testing Locally with QEMU:**

```bash
qemu-system-i386 -kernel bzImage -nographic -m 128M -append "console=ttyS0"

```

*(Exit using `Ctrl+A`, then `X`).*

**Booting in the v86 Web Emulator:**
To deploy this on the web via v86, you must pass specific boot parameters to prevent the kernel from panicking when it encounters v86's simplified hardware emulation.

Configure your JavaScript instance like this:

```javascript
emulator = new V86({
    wasm_path: "vendor/v86.wasm",
    memory_size: 128 * 1024 * 1024,
    bios: { url: "vendor/seabios.bin" },
    
    bzimage: { url: "bzImage" }, 
    cmdline: "console=ttyS0 noapic nolapic nosmp", // Prevents SMP/APIC kernel panics
    acpi: true, 
    
    autostart: true,
    disable_jit: false,
    
    uart1: true, // UI Terminal (ttyS0)
    uart2: true  // Backend Terminal (ttyS1)
});

```

You now have a system that boots instantly, drops the user into a styled UI terminal, and leaves an invisible root backdoor open on COM2 for programmatic control.