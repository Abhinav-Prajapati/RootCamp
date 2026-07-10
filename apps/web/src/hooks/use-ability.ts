import { useAbility as useCaslAbility } from '@casl/react';
import type { AppAbility } from '@/authorization';

export const useAbility = (): AppAbility => {
  return useCaslAbility<AppAbility>();
};
