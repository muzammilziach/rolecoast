import { describe, expect, it } from "vitest";
import {
  applicationListHref,
  nextApplicationSort,
  parseApplicationListSearchParams,
} from "./search-params";

describe("parseApplicationListSearchParams", () => {
  it("applies defaults", () => {
    expect(parseApplicationListSearchParams({})).toEqual({
      page: 1,
      pageSize: 25,
      sort: "updated_desc",
    });
  });

  it("parses and clamps values", () => {
    expect(
      parseApplicationListSearchParams({
        page: "2",
        pageSize: "500",
        sort: "company_asc",
      }),
    ).toEqual({ page: 2, pageSize: 100, sort: "company_asc" });
  });

  it("falls back on invalid values", () => {
    expect(
      parseApplicationListSearchParams({
        page: "0",
        pageSize: "nope",
        sort: "invalid",
      }),
    ).toEqual({ page: 1, pageSize: 25, sort: "updated_desc" });
  });

  it("uses the first value of repeated params", () => {
    expect(
      parseApplicationListSearchParams({
        page: ["3", "4"],
        sort: ["applied_asc"],
      }),
    ).toMatchObject({ page: 3, sort: "applied_asc" });
  });
});

describe("applicationListHref", () => {
  it("omits defaults", () => {
    expect(
      applicationListHref({ page: 1, pageSize: 25, sort: "updated_desc" }),
    ).toBe("/applications");
  });

  it("includes non-default values", () => {
    expect(
      applicationListHref({
        page: 2,
        pageSize: 50,
        sort: "company_asc",
      }),
    ).toBe("/applications?page=2&pageSize=50&sort=company_asc");
  });

  it("applies overrides", () => {
    expect(
      applicationListHref(
        { page: 2, pageSize: 50, sort: "company_asc" },
        { page: 1 },
      ),
    ).toBe("/applications?pageSize=50&sort=company_asc");
  });
});

describe("nextApplicationSort", () => {
  it("toggles the active column and defaults the others", () => {
    expect(nextApplicationSort("updated_desc", "updated")).toBe("updated_asc");
    expect(nextApplicationSort("company_asc", "company")).toBe("company_desc");
    expect(nextApplicationSort("applied_asc", "applied")).toBe("applied_desc");
    expect(nextApplicationSort("updated_desc", "company")).toBe("company_asc");
  });
});
