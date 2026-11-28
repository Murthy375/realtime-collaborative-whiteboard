// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// utils for testing
import { hashPassword } from "../../../src/utils/auth.utils";

suite("hashPassword suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return a non-empty hash different from plain password", () => {
    const plain = "my-password-123";
    const hash = hashPassword(plain);

    expect(typeof hash).toBe("string");
    expect(hash.length).toBeGreaterThan(0);
    expect(hash).not.toBe(plain);
  });

  test("return different hashes across calls due to random salt", () => {
    const plain = "my-password-123";
    const firstHash = hashPassword(plain);
    const secondHash = hashPassword(plain);

    expect(firstHash).not.toBe(secondHash);
  });

  test("throw when given a non-string input at runtime", () => {
    expect(() => hashPassword(null as unknown as string)).toThrow();
  });
});
