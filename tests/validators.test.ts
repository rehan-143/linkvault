import { describe, it, expect } from "vitest";
import { createLinkSchema, signupSchema, loginSchema } from "@/lib/validators";

describe("createLinkSchema", () => {
  it("accepts a valid destination with no slug", () => {
    const result = createLinkSchema.safeParse({ destination: "https://example.com" });
    expect(result.success).toBe(true);
  });

  it("accepts a valid custom slug", () => {
    const result = createLinkSchema.safeParse({
      destination: "https://example.com",
      slug: "my-campaign-2",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a destination missing the protocol", () => {
    const result = createLinkSchema.safeParse({ destination: "example.com" });
    expect(result.success).toBe(false);
  });

  it("normalizes an uppercase slug to lowercase instead of rejecting it", () => {
    const result = createLinkSchema.safeParse({
      destination: "https://example.com",
      slug: "MyCampaign",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.slug).toBe("mycampaign");
  });

  it("rejects a slug with consecutive hyphens or leading/trailing hyphens", () => {
    expect(
      createLinkSchema.safeParse({ destination: "https://example.com", slug: "a--b" }).success
    ).toBe(false);
    expect(
      createLinkSchema.safeParse({ destination: "https://example.com", slug: "-abc" }).success
    ).toBe(false);
  });

  it("rejects a slug under the 3-character minimum", () => {
    const result = createLinkSchema.safeParse({
      destination: "https://example.com",
      slug: "ab",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a slug exactly at the 40-character boundary", () => {
    const slug = "a".repeat(40);
    const result = createLinkSchema.safeParse({ destination: "https://example.com", slug });
    expect(result.success).toBe(true);
  });

  it("rejects a slug over the 40-character boundary", () => {
    const slug = "a".repeat(41);
    const result = createLinkSchema.safeParse({ destination: "https://example.com", slug });
    expect(result.success).toBe(false);
  });
});

describe("signupSchema", () => {
  it("accepts a valid signup payload", () => {
    const result = signupSchema.safeParse({
      name: "Rehan",
      email: "rehan@example.com",
      password: "supersecret1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a password under 8 characters", () => {
    const result = signupSchema.safeParse({
      name: "Rehan",
      email: "rehan@example.com",
      password: "short1",
    });
    expect(result.success).toBe(false);
  });

  it("lowercases email on parse", () => {
    const result = signupSchema.safeParse({
      name: "Rehan",
      email: "REHAN@Example.com",
      password: "supersecret1",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("rehan@example.com");
  });

  it("rejects an invalid email", () => {
    const result = signupSchema.safeParse({
      name: "Rehan",
      email: "not-an-email",
      password: "supersecret1",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ email: "rehan@example.com", password: "" });
    expect(result.success).toBe(false);
  });
});
