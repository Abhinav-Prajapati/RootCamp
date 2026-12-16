# Linux emulator state goes here

Put the compressed v86 emulator snapshot in this folder, e.g.

    docker/seaweedfs/seed/linux-state/emulator-state-1781173641565.bin.zst

`docker compose up` (the `seaweedfs-init` job) uploads every file in this folder
to the `linux-state` bucket, so it is served at:

    http://localhost:8333/linux-state/emulator-state-1781173641565.bin.zst

The web app reads that URL from `VITE_EMULATOR_STATE_URL` in `apps/web/.env.local`.
If you use a different filename, update that variable to match.

To grab the same file production uses:

    curl -L -o docker/seaweedfs/seed/linux-state/emulator-state-1781173641565.bin.zst \
      https://ybnullnqfaeathomapln.supabase.co/storage/v1/object/public/linux-state/emulator-state-1781173641565.bin.zst

After adding or replacing a file, re-run the upload:

    docker compose run --rm seaweedfs-init

Image files here are git-ignored (`*.zst`, `*.bin`).
