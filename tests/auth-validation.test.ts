import { describe, expect, it } from "vitest";

import {
  fieldErrors,
  signInSchema,
  signUpSchema,
} from "@/features/auth/validation";

describe("auth validation", () => {
  it("accepts a valid sign-up and normalizes the email", () => {
    const { data, errors } = fieldErrors(signUpSchema, {
      name: " Ada ",
      email: " ADA@Example.COM ",
      password: "longenough",
    });

    expect(errors).toEqual({});
    expect(data).toEqual({
      name: "Ada",
      email: "ada@example.com",
      password: "longenough",
    });
  });

  it("keeps one message per field", () => {
    const { errors } = fieldErrors(signUpSchema, {
      name: "",
      email: "nope",
      password: "short",
    });

    expect(errors.name).toMatch(/name/i);
    expect(errors.email).toMatch(/email/i);
    expect(errors.password).toMatch(/8/);
  });

  it("requires a password to sign in", () => {
    const { errors } = fieldErrors(signInSchema, {
      email: "ada@example.com",
      password: "",
    });
    expect(errors).toEqual({ password: "Enter your password" });
  });

  it("drops smuggled role or userId fields", () => {
    const { data } = fieldErrors(signUpSchema, {
      name: "Ada",
      email: "ada@example.com",
      password: "longenough",
      role: "admin",
      userId: "someone-else",
    });
    expect(data).toEqual({
      name: "Ada",
      email: "ada@example.com",
      password: "longenough",
    });
  });
});
