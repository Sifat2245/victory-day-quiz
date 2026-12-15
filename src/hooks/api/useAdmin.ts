import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminService } from "@/services/adminService";
import type { ReviewInput } from "@/types/admin";

const SESSION = ["admin", "session"];
const OVERVIEW = ["admin", "overview"];
const submissionKey = (id: string) => ["admin", "submission", id];

export const useAdminSession = () => useQuery({ queryKey: SESSION, queryFn: adminService.session });

export const useAdminOverview = () =>
  useQuery({ queryKey: OVERVIEW, queryFn: adminService.overview, refetchInterval: 10_000 });

export const useSubmission = (id: string, live: boolean) =>
  useQuery({
    queryKey: submissionKey(id),
    queryFn: () => adminService.submission(id),
    refetchInterval: live ? 10_000 : false,
  });

export function useLogin() {
  const client = useQueryClient();
  return useMutation({ mutationFn: adminService.login, onSuccess: () => client.setQueryData(SESSION, true) });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: adminService.logout,
    onSuccess: () => {
      client.removeQueries({ queryKey: OVERVIEW });
      client.setQueryData(SESSION, false);
    },
  });
}

function useOverviewMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: OVERVIEW }) });
}

export const useReview = (id: string) => useOverviewMutation((body: ReviewInput) => adminService.review(id, body));
export const useResetAttempt = () => useOverviewMutation(adminService.resetAttempt);
export const useRemoveParticipant = () => useOverviewMutation(adminService.removeParticipant);
export const useReleaseResults = () => useOverviewMutation(adminService.releaseResults);
export const useSaveSettings = () => useOverviewMutation(adminService.settings);
