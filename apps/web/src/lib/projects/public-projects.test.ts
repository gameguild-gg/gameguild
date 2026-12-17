import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  getProjectsForGetProjects: vi.fn(),
  getProjectsSlug: vi.fn(),
  getRequestAuthContext: vi.fn(),
}));

vi.mock("@/auth", () => ({
  getRequestAuthContext: mocks.getRequestAuthContext,
}));

vi.mock("@game-guild/client", () => ({
  createServerClient: mocks.createServerClient,
  GeneratedApi: {
    ProjectsModule: class {
      getProjectsForGetProjects = mocks.getProjectsForGetProjects;
      getProjectsSlug = mocks.getProjectsSlug;
    },
  },
}));

import { getPublishedProjects, getPublishedProjectsPage, getVisibleProject } from "./public-projects";

const apiProject = {
  id: "project-1",
  title: "API Project",
  slug: "api-project",
  shortDescription: "Published through the real API.",
  description: "A public project description.",
  type: "Game",
  developmentStatus: "Beta",
  status: "Published",
  visibility: "Public",
  tags: '["Testing Lab","Public"]',
  imageUrl: "https://cdn.gameguild.gg/projects/api-project/cover.jpg",
  featuredImageUrl: null,
  followerCount: 2,
  feedbackCount: 3,
  createdAt: "2026-08-13T00:00:00.000Z",
  updatedAt: "2026-08-13T00:00:00.000Z",
  releases: [],
  collaborators: [],
  creator: { id: "creator-1", name: "API Creator" },
};

describe("public Projects API queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getRequestAuthContext.mockResolvedValue({ token: "access-token", tenantId: "tenant-1" });
    mocks.createServerClient.mockReturnValue({ kind: "server-client" });
  });

  it("loads only published public projects and maps their API fields", async () => {
    mocks.getProjectsForGetProjects.mockResolvedValue({ ok: true, data: [apiProject] });

    const result = await getPublishedProjects();

    expect(mocks.getProjectsForGetProjects).toHaveBeenCalledWith({
      status: "Published",
      visibility: "Public",
      skip: 0,
      take: 24,
      sortBy: "UpdatedAt",
      sortDirection: "DESC",
    });
    expect(result).toEqual([
      expect.objectContaining({
        id: "project-1",
        slug: "api-project",
        title: "API Project",
        creatorId: "creator-1",
        creator: "API Creator",
        status: "Beta",
        tags: ["Testing Lab", "Public"],
        feedbackCount: 3,
        previewImage: "https://cdn.gameguild.gg/projects/api-project/cover.jpg",
      }),
    ]);
  });

  it("uses the requested offset for the next project page", async () => {
    mocks.getProjectsForGetProjects.mockResolvedValue({ ok: true, data: [apiProject] });

    await getPublishedProjectsPage(24, 24);

    expect(mocks.getProjectsForGetProjects).toHaveBeenCalledWith({
      status: "Published",
      visibility: "Public",
      skip: 24,
      take: 24,
      sortBy: "UpdatedAt",
      sortDirection: "DESC",
    });
  });

  it("sends search and type filters to the public API", async () => {
    mocks.getProjectsForGetProjects.mockResolvedValue({ ok: true, data: [apiProject] });

    await getPublishedProjectsPage(0, 25, " mothlight ", "Game");

    expect(mocks.getProjectsForGetProjects).toHaveBeenCalledWith({
      status: "Published",
      visibility: "Public",
      searchTerm: "mothlight",
      type: "Game",
      skip: 0,
      take: 25,
      sortBy: "UpdatedAt",
      sortDirection: "DESC",
    });
  });

  it("retries anonymously once when the authenticated public read answers 401 (#1570)", async () => {
    mocks.getProjectsForGetProjects
      .mockResolvedValueOnce({ ok: false, error: { name: "ApiError", message: "Unauthorized", status: 401 } })
      .mockResolvedValueOnce({ ok: true, data: [apiProject] });

    const result = await getPublishedProjects();

    expect(result).toEqual([expect.objectContaining({ id: "project-1", slug: "api-project" })]);
    expect(mocks.getProjectsForGetProjects).toHaveBeenCalledTimes(2);
    // The retry must not carry the expired bearer token.
    const retryClient = mocks.createServerClient.mock.results[1]!.value;
    expect(retryClient.auth).toBeUndefined();
  });

  it("surfaces public catalog API failures instead of returning an empty list", async () => {
    mocks.getProjectsForGetProjects.mockResolvedValue({
      ok: false,
      error: { name: "ApiError", message: "Unavailable", status: 503 },
    });

    await expect(getPublishedProjectsPage(0, 25)).rejects.toThrow("Public projects could not be loaded.");
  });

  it("exposes only safe external URLs as actionable project resources", async () => {
    mocks.getProjectsForGetProjects.mockResolvedValue({
      ok: true,
      data: [{ ...apiProject, websiteUrl: "https://mothlight.example", repositoryUrl: "javascript:alert(1)" }],
    });

    const [project] = await getPublishedProjectsPage(48, 24);

    expect(project?.media).toContainEqual({
      label: "Project website",
      detail: "https://mothlight.example",
      href: "https://mothlight.example/",
    });
    expect(project?.media).toContainEqual({
      label: "Source repository",
      detail: "javascript:alert(1)",
      href: undefined,
    });
  });

  it("delegates slug visibility to the API and hides inaccessible projects", async () => {
    mocks.getProjectsSlug.mockResolvedValue({
      ok: false,
      error: { name: "ApiError", message: "Not found", status: 404 },
    });

    await expect(getVisibleProject("private-project")).resolves.toBeNull();
    expect(mocks.getProjectsSlug).toHaveBeenCalledWith("private-project", {
      includeTeam: true,
      includeReleases: true,
      includeCollaborators: true,
    });
  });

  it("surfaces project API failures that are not a not-found response", async () => {
    mocks.getProjectsSlug.mockResolvedValue({
      ok: false,
      error: { name: "ApiError", message: "Unavailable", status: 503 },
    });

    await expect(getVisibleProject("mothlight")).rejects.toThrow("Public project could not be loaded.");
  });
});
