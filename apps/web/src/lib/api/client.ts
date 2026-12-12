import {
  applicationBoardResponseSchema,
  applicationListResponseSchema,
  applicationSchema,
  statusTimelineResponseSchema,
  type Application,
  type ApplicationBoardResponse,
  type ApplicationListQuery,
  type ApplicationListResponse,
  type CreateApplication,
  type StatusTimelineResponse,
  type UpdateApplication,
} from "@rolecoast/contracts";
import { ApiClientError } from "./errors";
import { apiRequest, apiRequestVoid } from "./request";

export interface ApiClient {
  listApplications(
    query: ApplicationListQuery,
  ): Promise<ApplicationListResponse>;
  listBoardApplications(): Promise<ApplicationBoardResponse>;
  getApplication(id: string): Promise<Application | null>;
  getApplicationTimeline(id: string): Promise<StatusTimelineResponse>;
  createApplication(input: CreateApplication): Promise<Application>;
  updateApplication(
    id: string,
    input: UpdateApplication,
  ): Promise<Application>;
  deleteApplication(id: string): Promise<void>;
}

export function createApiClient(token: string, baseUrl: string): ApiClient {
  return {
    listApplications(query) {
      return apiRequest({
        token,
        baseUrl,
        path: "/applications",
        schema: applicationListResponseSchema,
        query: {
          page: query.page,
          pageSize: query.pageSize,
          sort: query.sort,
        },
      });
    },

    async getApplication(id) {
      try {
        return await apiRequest({
          token,
          baseUrl,
          path: `/applications/${id}`,
          schema: applicationSchema,
        });
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) {
          return null;
        }
        throw error;
      }
    },

    listBoardApplications() {
      return apiRequest({
        token,
        baseUrl,
        path: "/applications/board",
        schema: applicationBoardResponseSchema,
      });
    },

    getApplicationTimeline(id) {
      return apiRequest({
        token,
        baseUrl,
        path: `/applications/${id}/timeline`,
        schema: statusTimelineResponseSchema,
      });
    },

    createApplication(input) {
      return apiRequest({
        token,
        baseUrl,
        path: "/applications",
        method: "POST",
        body: input,
        schema: applicationSchema,
      });
    },

    updateApplication(id, input) {
      return apiRequest({
        token,
        baseUrl,
        path: `/applications/${id}`,
        method: "PATCH",
        body: input,
        schema: applicationSchema,
      });
    },

    deleteApplication(id) {
      return apiRequestVoid({
        token,
        baseUrl,
        path: `/applications/${id}`,
        method: "DELETE",
      });
    },
  };
}
