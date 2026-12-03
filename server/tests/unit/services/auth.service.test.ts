// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// types
import { FakeUserData } from "../../types/auth.types";

// utils
import { hashPassword } from "../../../src/utils/auth.utils";
vi.mock("../../../src/utils/auth.utils", () => ({
  hashPassword: vi.fn(),
}));

// db
import { db } from "../../../src/db/postgres-connection";
vi.mock("../../../src/db/postgres-connection", () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
  },
}));

// services
import {
  getUserByEmail,
  registerUserService,
} from "../../../src/services/auth.service";

// mocked query chain for `getUserByEmail`
function mockGetUserByEmailQueryChain(rows: FakeUserData[]) {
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
    const now = new Date("2026-12-03T00:00:00.000Z");
    const fakeUserData: FakeUserData = {
      id: "foo_bar_01",
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      password: "foo_bar_password",
      createdAt: now,
      updatedAt: now,
    };
    const mocks = mockGetUserByEmailQueryChain([fakeUserData]);

    // Act, calling the real `getUserByEmail` function
    const result = await getUserByEmail("foo_bar@example.com");

    // Assert
    expect(result).toStrictEqual(fakeUserData);
    expect(mocks.select).toHaveBeenCalledOnce();
    expect(mocks.select).toHaveBeenCalledWith();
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
    const now = new Date("2026-12-03T00:00:00.000Z");
    const fakeUserData: FakeUserData = {
      id: "foo_bar_01",
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      password: "foo_bar_password",
      createdAt: now,
      updatedAt: now,
    };

    mockGetUserByEmailQueryChain([fakeUserData]);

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

    mockGetUserByEmailQueryChain([]); // [] means zero matching rows found in the db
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
