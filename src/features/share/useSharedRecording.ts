import { useQuery } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { openSnapshot } from "./snapshot";

export function useSharedRecording() {
  const hash = useRouterState({
    select: ({ location }) => (location.hash.startsWith("share=") ? location.hash : ""),
  });
  const query = useQuery({
    queryKey: ["shared-recording", hash],
    queryFn: () => openSnapshot(hash),
    enabled: !!hash,
    retry: false,
    staleTime: Infinity,
  });
  return { active: !!hash, error: query.isError, data: query.data };
}
