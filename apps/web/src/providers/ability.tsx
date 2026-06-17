import { AbilityProvider as CaslAbilityProvider } from '@casl/react';
import type { AppAbility } from '@rootcamp/db';
import { defineAbilityFor } from '@rootcamp/db';

import { useAuth } from './auth';

export const AbilityProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  
  // Create an ability instance. If there's no user, defineAbilityFor might need to handle null, 
  // or we can just pass an empty user-like object.
  // defineAbilityFor(user) takes a User object. If user is null, we can pass an object with role: 'guest' or similar.
  // Looking at defineAbilityFor in db/src/ability.ts, it doesn't strictly check for null, it expects user.role.
  const abilityUser = user || { role: 'guest', id: 'guest' };
  const ability: AppAbility = defineAbilityFor(abilityUser as any);

  return (
    <CaslAbilityProvider value={ability}>
      {children}
    </CaslAbilityProvider>
  );
};
