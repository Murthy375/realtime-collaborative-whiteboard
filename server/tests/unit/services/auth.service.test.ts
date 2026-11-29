// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// utils for testing
import { hashPassword } from "../../../src/utils/auth.utils";

// modules for testing
import { db } from "../../../src/db/postgres-connection";

// services for testing
import {
  getUserByEmail,
  registerUserService,
} from "../../../src/services/auth.service";

// mocked db module
vi.mock("../../../src/db/postgres-connection", () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
  },
}));

// mocked query chain for `getUserByEmail`
function mockGetUserByEmailQueryChain(
  rows: Array<{ id: string; email: string }>,
) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn().mockReturnValue({ limit });
  const from = vi.fn().mockReturnValue({ where });

  vi.mocked(db.select).mockReturnValue({ from } as never);

  return { select: db.select, from, where, limit };
}

suite("getUserByEmail suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return the user when email exists in the database", async () => {
    // Arrange, create fake data
    const fakeRow = { id: "user_01", email: "foo_bar@example.com" };
    const mocks = mockGetUserByEmailQueryChain([fakeRow]);

    // Act, calling the real `getUserByEmail` function
    const result = await getUserByEmail("foo_bar@example.com");

    // Assert
    expect(result).toStrictEqual(fakeRow);
    expect(mocks.select).toHaveBeenCalledOnce();
    expect(mocks.limit).toHaveBeenCalledWith(1);
  });

  test("return undefined when the given email does not exist in the database", async () => {
    // Arrange
    mockGetUserByEmailQueryChain([]); // [] means zero matching rows found in the db

    // Act
    const result = await getUserByEmail("does_not_exists@example.com");

    // Assert
    expect(result).toBeUndefined();
  });
});

vi.mock("../../../src/utils/auth.utils", () => ({
  hashPassword: vi.fn(),
}));

type CreatedUserRow = {
  id: string;
  name: string;
  fname: string;
  lname: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

// mocked query chain for `registerUserService`
function mockRegisterNewUserQueryChain(rows: CreatedUserRow[]) {
  const returning = vi.fn().mockResolvedValue(rows);
  const values = vi.fn().mockReturnValue({ returning });

  vi.mocked(db.insert).mockReturnValue({ values } as never);

  return { insert: db.insert, values, returning };
}

suite("registerUserService suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return null when a user with the email already exists", async () => {
    // Arrange, mocking `getUserByEmail` which queries an existing user
    mockGetUserByEmailQueryChain([
      { id: "user_01", email: "alice@example.com" },
    ]);

    // Act
    const result = await registerUserService({
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      password: "foo_bar_passwd",
    });

    // Assert
    expect(result).toBeNull();
    expect(hashPassword).not.toHaveBeenCalled();
    expect(db.insert).not.toHaveBeenCalled();
  });

  test("hash password, insert user, and return created user when email is new", async () => {
    // Arrange
    const now = new Date("2026-11-28T00:00:00.000Z");
    const createdUser: CreatedUserRow = {
      id: "user_02",
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      createdAt: now,
      updatedAt: now,
    };

    mockGetUserByEmailQueryChain([]); // // [] means zero matching rows found in the db
    vi.mocked(hashPassword).mockReturnValue("foo_bar_passwd");
    const insertMocks = mockRegisterNewUserQueryChain([createdUser]);

    // Act
    const result = await registerUserService({
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      password: "foo_bar_passwd",
    });

    // Assert
    expect(hashPassword).toHaveBeenCalledWith("foo_bar_passwd");
    expect(insertMocks.insert).toHaveBeenCalledOnce();
    expect(insertMocks.values).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "foo_bar@example.com",
        password: "foo_bar_passwd",
      }),
    );
    expect(result).toStrictEqual(createdUser);
  });
});
