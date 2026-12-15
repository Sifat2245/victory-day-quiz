import type { AdminOverview, AdminSubmissionDetail, ReviewInput, SettingsInput } from "@/types/admin";
import { http } from "./http";

export const adminService = {
  session: () => http.get<{ signedIn: boolean }>("/admin/session").then((r) => r.data.signedIn),
  login: (password: string) => http.post("/admin/session", { password }),
  logout: () => http.delete("/admin/session"),
  overview: () => http.get<AdminOverview>("/admin/overview").then((r) => r.data),
  submission: (id: string) => http.get<AdminSubmissionDetail>(`/admin/submissions/${id}`).then((r) => r.data),
  review: (id: string, body: ReviewInput) => http.patch(`/admin/submissions/${id}`, body),
  resetAttempt: (id: string) => http.delete(`/admin/submissions/${id}`),
  removeParticipant: (id: string) => http.delete(`/admin/participants/${id}`),
  releaseResults: (released: boolean) => http.put("/admin/results", { released }),
  settings: (body: SettingsInput) => http.put("/admin/settings", body),
};
