### Phase 1: Create Drive & Boot Live CD

Run these commands on your host machine to create the blank image and boot into the Alpine installer:

**1. Create a 128MB raw image:**

```bash
qemu-img create -f raw alpine-v86.img 128M
```

**2. Boot the virtual machine from the ISO:**

```bash
qemu-system-i386 -m 256 \
  -boot once=d \
  -cdrom alpine-virt-3.23.4-x86.iso \
  -hda alpine-v86.img \
  -nographic
```

*Log in as `root` when prompted.*

---

### Phase 2: Network & Tools

Alpine needs the internet to download formatting tools and the bootloader.

**1. Bring the network online:**

```bash
ip link set dev eth0 up
udhcpc

```

**2. Set up repositories and install required packages:**

```bash
setup-apkrepos -1
apk update
apk add e2fsprogs syslinux

```

---

### Phase 3: Partitioning

Create a single, bootable partition.

**1. Open fdisk:**

```bash
fdisk /dev/sda
```

**2. Press these exact keys, hitting Enter after each:**

* `n` (New partition)
* `p` (Primary)
* `1` (Partition 1)
* `Enter` (Accept default first sector)
* `Enter` (Accept default last sector)
* `a` (Make bootable)
* `1` (Select partition 1)
* `w` (Write changes and exit)

---

### Phase 4: Formatting & Mounting

This is the important step. We format as `ext4` but strip out the modern 64-bit features so Syslinux can read it.

**1. Format the partition:**

```bash
mkfs.ext4 -O ^64bit,^metadata_csum /dev/sda1
```

*(Press `y` if it asks to proceed).*

**2. Mount the drive:**

```bash
mount -t ext4 /dev/sda1 /mnt
```

---

### Phase 5: Installation & Bootloader Setup

Bypass the automatic installer and place everything manually.

**1. Install the base system:**

```bash
setup-disk -m sys /mnt

```

*(Ignore any "Not a directory: /mnt/boot" errors here).*

**2. Create the boot folder and install extlinux:**

```bash
mkdir -p /mnt/boot
extlinux --install /mnt/boot

```

**3. Copy the missing Syslinux modules:**

```bash
cp /usr/share/syslinux/*.c32 /mnt/boot/

```

**4. Write the Master Boot Record (MBR):**

```bash
dd bs=440 count=1 conv=notrunc if=/usr/share/syslinux/mbr.bin of=/dev/sda

```

**5. Create the boot config file:**
*(Copy and paste this entire block at once)*

```bash
cat << 'EOF' > /mnt/boot/extlinux.conf
DEFAULT alpine
PROMPT 0
TIMEOUT 10
LABEL alpine
  LINUX /boot/vmlinuz-virt
  INITRD /boot/initramfs-virt
  APPEND root=/dev/sda1 rootfstype=ext4 rw
EOF

```

**6. Unmount and cleanly shut down:**

```bash
umount /mnt
poweroff
```

---

### Phase 6: First Boot & Network Persistence

You now have a fully functional v86 image! Let's boot it up and make the network turn on automatically.

**1. Boot directly from the hard drive (Host machine):**

```bash
qemu-system-i386 -m 256 -hda alpine-v86.img -nographic
```

*Log in as `root` (no password).*

**2. Make the network persistent (Inside Alpine):**

```bash
cat << 'EOF' > /etc/network/interfaces
auto lo
iface lo inet loopback

auto eth0
iface eth0 inet dhcp
EOF

rc-update add networking boot
service networking start
```

---

### Phase 7: User Setup, Hostname & Cleanup

> **Note:** You are already logged in as `root` from Phase 6. No need to `su` or `sudo`.

**1. Create the `comrade` user with no password:**

```bash
# Create the user with no password and 'ash' as the default shell
adduser -D -s /bin/ash comrade
```

**2. Install `doas` and grant passwordless sudo to wheel group:**

```bash
apk add doas

# Add comrade to the wheel group
adduser comrade wheel

# Allow wheel group to use doas without a password
mkdir -p /etc/doas.d
echo "permit nopass :wheel" > /etc/doas.d/doas.conf
```

**3. Set a password for `comrade` (optional but recommended):**

```bash
passwd comrade
```

**4. Set the hostname to `rootcamp`:**

```bash
# Set hostname config
echo "rootcamp" > /etc/hostname

# Update hosts file
sed -i 's/localhost/localhost rootcamp/' /etc/hosts

# Apply immediately
hostname -F /etc/hostname
```

**5. Clean up before taking a snapshot:**

```bash
# Clear APK package cache
rm -rf /var/cache/apk/*

# Clear temp files
rm -rf /tmp/* /var/tmp/*

# Drop pagecache, dentries, and inodes from memory
echo 3 > /proc/sys/vm/drop_caches
```

---

### Phase 8: Auto-Login Setup

## 1. Create the Auto-Login Script

Create a script that automatically logs in as root without requiring a password:

```bash
cat << 'EOF' > /sbin/autologin
#!/bin/sh
exec /bin/login -f root
EOF

chmod +x /sbin/autologin
```

## 2. Enable Auto-Login on the Serial Console Ports

Since you're using **serial console only** (no VGA display), configure the serial ports: **ttyS0** (first serial port) and **ttyS1** (second serial port for dual-terminal interface).

Run these sed commands to configure auto-login in `/etc/inittab`:

```bash
# REQUIRED: Enable auto-login on Serial Port 0 (TTY 0)
sed -i 's/^ttyS0::respawn.*/ttyS0::respawn:\/sbin\/getty -n -l \/sbin\/autologin -L ttyS0 115200 vt100/' /etc/inittab

# REQUIRED: Enable auto-login on Serial Port 1 (TTY 1)
sed -i 's/^ttyS1::respawn.*/ttyS1::respawn:\/sbin\/getty -n -l \/sbin\/autologin -L ttyS1 115200 vt100/' /etc/inittab
```

If the ttyS1 line doesn't exist in `/etc/inittab`, add it manually:

```bash
# Safety fallback: If sed doesn't find ttyS1 line, add it
grep -q "ttyS1::respawn" /etc/inittab || echo "ttyS1::respawn:/sbin/getty -n -l /sbin/autologin -L ttyS1 115200 vt100" >> /etc/inittab
```

**Note:** The `-n` flag (no prompt) prevents getty from prompting for a username, allowing automatic login.

## 3. Add a Colored Shell Prompt

Add a colored prompt script that runs when logging in. Alpine sources scripts from `/etc/profile.d/`:

```bash
cat << 'EOF' > /etc/profile.d/color_prompt.sh
# Set the PS1 prompt with ANSI color codes
# Format: root@alpine:~# (with green username and blue directory)
export PS1='\[\e[1;32m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]# '
EOF
```

## 4. Restart and Test

Apply the changes by restarting the system:

```bash
reboot
```

After reboot, both serial consoles (ttyS0 and ttyS1) should automatically log in as root without prompting for credentials.