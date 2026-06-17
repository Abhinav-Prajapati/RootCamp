import { useAbility as useCaslAbility } from '@casl/react';
import type { AppAbility } from '@rootcamp/db';

export const useAbility = (): AppAbility => {
  return useCaslAbility<AppAbility>();
};
