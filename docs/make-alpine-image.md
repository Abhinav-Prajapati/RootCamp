### Phase 1: Create Drive & Boot Live CD

Run these commands on your host machine to create the blank image and boot into the Alpine installer:

**1. Create a 256MB raw image:**

```bash
qemu-img create -f raw alpine-v86.img 256M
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

## 1. Create the Auto-Login Script

We will create a tiny script that forces the system to log in as root without asking for authentication.

(Copy and paste this block):

```bash
cat << 'EOF' > /sbin/autologin
#!/bin/sh
exec /bin/login -f root
EOF

chmod +x /sbin/autologin
```

## 2. Enable Auto-Login on the TTYs

Note: tty0 isn't a real terminal—it's just Linux's alias for "whatever monitor is currently active." We need to apply this to the actual terminals: tty1 and tty2 (for the v86 web screen), and ttyS0 (so it still works in your QEMU -nographic terminal).

Run these sed commands to replace the default login prompts with our new auto-login script inside /etc/inittab:

```bash
# Enable auto-login on the v86 VGA screens
sed -i 's/^tty1::respawn.*/tty1::respawn:\/sbin\/getty -l \/sbin\/autologin 38400 tty1/' /etc/inittab
sed -i 's/^tty2::respawn.*/tty2::respawn:\/sbin\/getty -l \/sbin\/autologin 38400 tty2/' /etc/inittab

# Enable auto-login on the QEMU serial terminal (-nographic)
sed -i 's/^ttyS0::respawn.*/ttyS0::respawn:\/sbin\/getty -l \/sbin\/autologin -L ttyS0 115200 vt100/' /etc/inittab
```

## 3. Add the Colored Shell Prompt

Alpine looks in the /etc/profile.d/ folder for scripts to run when a user logs in. We will drop a custom prompt script in there.

This will make your prompt look exactly like Ubuntu/Arch: `root@camp:~#` (with root@camp in bright green, and the directory ~ in bright blue).

(Copy and paste this block):

```bash
cat << 'EOF' > /etc/profile.d/color_prompt.sh
# Set the PS1 prompt variable with ANSI color codes
export PS1='\[\e[1;32m\]\u@\h\[\e[0m\]:\[\e[1;34m\]\w\[\e[0m\]# '
EOF
```

## 4. Apply and Test

Everything is saved! Now just restart the virtual machine:

```bash
reboot
```