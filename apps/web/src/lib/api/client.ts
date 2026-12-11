import {
  applicationListResponseSchema,
  applicationSchema,
  type Application,
  type ApplicationListQuery,
  type ApplicationListResponse,
  type CreateApplication,
  type UpdateApplication,
} from "@rolecoast/contracts";
import { ApiClientError } from "./errors";
import { apiRequest, apiRequestVoid } from "./request";

export interface ApiClient {
  listApplications(
    query: ApplicationListQuery,
  ): Promise<ApplicationListResponse>;
  getApplication(id: string): Promise<Application | null>;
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
