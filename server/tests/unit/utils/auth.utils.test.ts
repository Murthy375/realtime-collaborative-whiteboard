// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// utils for testing
import {
  hashPassword,
  verifyPassword,
  generateToken,
} from "../../../src/utils/auth.utils";

// bcrypt
import bcrypt from "bcryptjs";

// jose
import { SignJWT } from "jose";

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

// mocking jose (SignJWT)
const mockSetProtectedHeader = vi.fn().mockReturnThis();
const mockSetIssuedAt = vi.fn().mockReturnThis();
const mockSetExpirationTime = vi.fn().mockReturnThis();
const mockSign = vi.fn().mockResolvedValue("mock.jwt.token");

vi.mock("jose", () => ({
  SignJWT: vi.fn().mockImplementation(function () {
    return {
      setProtectedHeader: mockSetProtectedHeader,
      setIssuedAt: mockSetIssuedAt,
      setExpirationTime: mockSetExpirationTime,
      sign: mockSign,
    };
  }),
}));

type FakePayload = {
  id: string;
  name: string;
  createdAt: string;
};

suite("generateToken suite", () => {
  test("return a non-empty JWT string for access token", async () => {
    // Arrange
    const secret: string = "some_access_secret";

    const fakePayload: FakePayload = {
      id: "foo_barid",
      name: "foo_bar",
      createdAt: "some_day_foo_bar_was_created",
    };

    const expiresIn: number = 900;

    // Act
    const token = await generateToken(secret, fakePayload, expiresIn);

    // Assert
    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);
    expect(token).toBe("mock.jwt.token");
    expect(SignJWT).toHaveBeenCalledOnce();
    expect(mockSign).toHaveBeenCalledOnce();
  });

  test("reject when signing fails", async () => {
    // if the secret/payload/expiresIn is not sent by the service then `generateToken()` util fails

    // Arrange
    const secret: string = "some_access_secret";

    const fakePayload: FakePayload = {
      id: "foo_barid",
      name: "foo_bar",
      createdAt: "some_day_foo_bar_was_created",
    };

    const expiresIn: number = 900;

    const signError = new Error("signing failed"); // this error is thrown when `SignJWT()` method fails

    // Act
    mockSign.mockRejectedValueOnce(signError);
    const token = generateToken(secret, fakePayload, expiresIn);

    // Assert
    await expect(token).rejects.toThrow("signing failed");
  });
});
