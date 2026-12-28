import { apiFetch } from "./client";

export const GrievancesAPI = {
  list: () => apiFetch("/grievances", { noCache: true }),

  assign: (grievanceId, departmentId, officerId) =>
    apiFetch(`/grievances/${grievanceId}/assign`, {
      method: "POST",
      body: JSON.stringify({ departmentId, officerId })
    }),

  update: (grievanceId, data) =>
    apiFetch(`/grievances/${grievanceId}`, {
      method: "PATCH",
      body: JSON.stringify(data)
    }),

  submitDelayReason: (grievanceId, reason) =>
    apiFetch(`/grievances/${grievanceId}/delay-reason`, {
      method: "POST",
      body: JSON.stringify({ reason })
    })
};
