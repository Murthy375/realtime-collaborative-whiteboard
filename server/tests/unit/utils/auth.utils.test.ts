// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// utils for testing
import { hashPassword, verifyPassword } from "../../../src/utils/auth.utils";

// bcrypt
import bcrypt from "bcryptjs";

// mocking bcryptjs
vi.mock("bcryptjs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("bcryptjs")>();
  return {
    ...actual,
    default: {
      ...actual.default,
      compareSync: vi.fn(),
    },
  };
});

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

suite("verifyPassword suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return true as user given password and DB stored password is a match", () => {
    // Arrange
    const plainPassword = "right_password";
    const hashPassword = "fake$hash$of$right$password$for$testing$123";
    vi.mocked(bcrypt.compareSync).mockReturnValue(true);

    // Act
    const isPasswordMatch = verifyPassword(plainPassword, hashPassword);

    // Assert
    expect(bcrypt.compareSync).toHaveBeenCalledOnce();
    expect(bcrypt.compareSync).toHaveBeenCalledWith(
      plainPassword,
      hashPassword,
    );
    expect(isPasswordMatch).toBe(true);
  });

  test("return false as user given password and DB stored password is not a match", () => {
    // Arrange
    const plainPassword = "right_password";
    const hashPassword = "fake$hash$of$right$password$for$testing$123";
    vi.mocked(bcrypt.compareSync).mockReturnValue(false);

    // Act
    const isPasswordMatch = verifyPassword(plainPassword, hashPassword);

    // Assert
    expect(bcrypt.compareSync).toHaveBeenCalledOnce();
    expect(bcrypt.compareSync).toHaveBeenCalledWith(
      plainPassword,
      hashPassword,
    );
    expect(isPasswordMatch).toBe(false);
  });
});
