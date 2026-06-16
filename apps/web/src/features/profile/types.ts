import type { InferResponseType } from 'hono/client';
import { apiClient } from '@/lib/api-client';

type ProfileResponse = InferResponseType<typeof apiClient.api.profile.$get>;
export type UserProfile = ProfileResponse extends { user: infer U } ? U : any;
