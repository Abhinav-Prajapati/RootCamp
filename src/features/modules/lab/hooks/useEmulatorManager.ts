/**
 * @file useEmulatorManager.ts
 * @description Manages the LinuxEmulatorManager lifecycle — creation on mount, cleanup on unmount.
 */

import { useState, useEffect } from 'react';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';

export function useEmulatorManager() {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);
    return () => managerInstance.terminate();
  }, []);

  return manager;
}
