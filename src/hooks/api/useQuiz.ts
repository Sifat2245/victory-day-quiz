import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DEFAULT_SETTINGS } from "@/config/event";
import { quizService, type SyncedQuizState } from "@/services/quizService";
import type { AnswerInput } from "@/types/quiz";

export const QUIZ_STATE = ["quiz", "state"];

export function useQuizState() {
  return useQuery({
    queryKey: QUIZ_STATE,
    queryFn: quizService.state,
    // During the exam the page keeps its own state; polling would only add load.
    refetchInterval: (query) => (query.state.data?.attempt?.status === "active" ? false : 15_000),
    refetchOnWindowFocus: (query) => query.state.data?.attempt?.status !== "active",
  });
}

export const useQuizSettings = () => useQuizState().data?.settings ?? DEFAULT_SETTINGS;

export function useRegister() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: quizService.register,
    onSuccess: () => client.invalidateQueries({ queryKey: QUIZ_STATE }),
  });
}

export function useEnter() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: quizService.enter,
    onSuccess: () => client.invalidateQueries({ queryKey: QUIZ_STATE }),
  });
}

export function useStart() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: quizService.start,
    onSuccess: (state: SyncedQuizState) => client.setQueryData(QUIZ_STATE, state),
  });
}

export function useSubmit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (answers: AnswerInput[]) => quizService.submit(answers),
    retry: 4,
    retryDelay: 1500,
    onSuccess: (state: SyncedQuizState) => client.setQueryData(QUIZ_STATE, state),
  });
}
