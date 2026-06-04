import { useGetPageContent } from "@workspace/api-client-react";

export function usePageContent<T extends Record<string, unknown>>(key: string, defaults: T): T {
  const { data } = useGetPageContent(key);
  const c = (data?.content ?? {}) as Partial<T>;
  return { ...defaults, ...c };
}
