import {
  QueryClient,
  QueryCache,
  MutationCache,
  type UseQueryOptions,
  type UseMutationOptions,
  type DefaultOptions
} from '@tanstack/react-query';

// Centralized error handler (replace console.error with your toast library e.g., Sonner, toast)
const handleGlobalError = (error: Error) => {
  console.error('Global Error Caught:', error.message);
  // toast.error(error.message);
};

const defaultOptions: DefaultOptions = {
  queries: {
    refetchOnWindowFocus: false,
    retry: false,
  },
};

export const queryClient = new QueryClient({
  defaultOptions,
  queryCache: new QueryCache({
    onError: (error) => {
      handleGlobalError(error);
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      handleGlobalError(error);
    },
  }),
});

export type ExtractFnReturnType<FnType extends (...args: any) => any> = Awaited<ReturnType<FnType>>;

// Helper type to allow overriding query options in the custom hook
export type QueryConfig<QueryFnType extends (...args: any) => any> = Omit<
  UseQueryOptions<ExtractFnReturnType<QueryFnType>, Error, ExtractFnReturnType<QueryFnType>, any>,
  'queryKey' | 'queryFn'
>;

// Helper type to allow overriding mutation options in the custom hook
export type MutationConfig<MutationFnType extends (...args: any) => any> = UseMutationOptions<
  ExtractFnReturnType<MutationFnType>,
  Error,
  Parameters<MutationFnType>[0],
  any
>;