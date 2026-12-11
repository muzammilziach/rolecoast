import type { Application } from "@rolecoast/contracts";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApplicationForm } from "./application-form";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  getBrowserApi: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));

vi.mock("@/lib/api/browser", () => ({
  getBrowserApi: mocks.getBrowserApi,
}));

const saved: Application = {
  id: "11111111-1111-4111-8111-111111111111",
  company: "Acme",
  title: "Engineer",
  jobUrl: null,
  jobDescription: null,
  location: null,
  workMode: null,
  source: null,
  status: "wishlist",
  priority: "medium",
  salaryMin: null,
  salaryMax: null,
  currency: "EUR",
  appliedAt: null,
  deadlineAt: null,
  archivedAt: null,
  createdAt: "2026-12-11T00:00:00.000Z",
  updatedAt: "2026-12-11T00:00:00.000Z",
};

beforeEach(() => {
  mocks.push.mockClear();
  mocks.refresh.mockClear();
  mocks.getBrowserApi.mockReset();
  mocks.createApplication.mockReset();
  mocks.updateApplication.mockReset();
  mocks.getBrowserApi.mockResolvedValue({
    listApplications: vi.fn(),
    getApplication: vi.fn(),
    createApplication: mocks.createApplication,
    updateApplication: mocks.updateApplication,
    deleteApplication: vi.fn(),
  });
});

afterEach(cleanup);

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), {
    target: { value },
  });
}

describe("ApplicationForm", () => {
  it("shows required field errors before calling the API", async () => {
    render(<ApplicationForm mode="create" />);

    fireEvent.click(
      screen.getByRole("button", { name: "Create application" }),
    );

    expect(await screen.findAllByText("Required")).toHaveLength(2);
    expect(mocks.getBrowserApi).not.toHaveBeenCalled();
  });

  it("validates the salary range", async () => {
    render(<ApplicationForm mode="create" />);
    fill("Company", "Acme");
    fill("Job title", "Engineer");
    fill("Minimum salary", "100");
    fill("Maximum salary", "50");

    fireEvent.click(
      screen.getByRole("button", { name: "Create application" }),
    );

    expect(
      await screen.findByText(
        "Minimum salary cannot exceed maximum salary",
      ),
    ).toBeDefined();
    expect(mocks.getBrowserApi).not.toHaveBeenCalled();
  });

  it("creates an application and opens its detail page", async () => {
    mocks.createApplication.mockResolvedValue(saved);

    render(<ApplicationForm mode="create" />);
    fill("Company", "Acme");
    fill("Job title", "Engineer");

    fireEvent.click(
      screen.getByRole("button", { name: "Create application" }),
    );

    await waitFor(() =>
      expect(mocks.createApplication).toHaveBeenCalledWith(
        expect.objectContaining({
          company: "Acme",
          title: "Engineer",
          status: "wishlist",
          currency: "EUR",
        }),
      ),
    );
    expect(mocks.push).toHaveBeenCalledWith(
      `/applications/${saved.id}`,
    );
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("updates an existing application", async () => {
    mocks.updateApplication.mockResolvedValue(saved);
    const application = { ...saved, company: "Old Co" };

    render(
      <ApplicationForm mode="edit" application={application} />,
    );
    fill("Company", "New Co");

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(mocks.updateApplication).toHaveBeenCalledWith(
        application.id,
        expect.objectContaining({ company: "New Co" }),
      ),
    );
    expect(mocks.push).toHaveBeenCalledWith(
      `/applications/${application.id}`,
    );
  });
});
