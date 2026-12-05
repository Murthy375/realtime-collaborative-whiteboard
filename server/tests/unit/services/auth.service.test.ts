// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// types
import { FakeUserData } from "../../types/auth.types";

// utils
import {
  hashPassword,
  verifyPassword,
  generateToken,
} from "../../../src/utils/auth.utils";
vi.mock("../../../src/utils/auth.utils", () => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn(),
  generateToken: vi.fn(),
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
  loginUserService,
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

suite("loginUserService suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return JWT tokens and user info", async () => {
    // Arrange
    const inputEmail: string = "foo_bar@example.com";
    const inputPassword: string = "foo_bar_password";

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

    const selectMocks = mockGetUserByEmailQueryChain([fakeUserData]);
    vi.mocked(verifyPassword).mockReturnValue(true);
    vi.mocked(generateToken)
      .mockResolvedValueOnce("mock_access_token")
      .mockResolvedValueOnce("mock_refresh_token");

    // Act
    const result = await loginUserService(inputEmail, inputPassword);

    // Assert
    expect(selectMocks.select).toHaveBeenCalledOnce();
    expect(selectMocks.limit).toHaveBeenCalledWith(1);
    expect(verifyPassword).toHaveBeenCalledWith(
      inputPassword,
      fakeUserData.password,
    );
    expect(generateToken).toHaveBeenCalledTimes(2);
    expect(result).toStrictEqual({
      success: true,
      data: {
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        user: {
          id: fakeUserData.id,
          name: fakeUserData.name,
          fname: fakeUserData.fname,
          lname: fakeUserData.lname,
          email: fakeUserData.email,
          createdAt: fakeUserData.createdAt,
          updatedAt: fakeUserData.updatedAt,
        },
      },
    });
  });

  test("return appropriate status code and error message when user email does not exist", async () => {
    // Arrange
    const inputEmail: string = "foo_bar@example.com";
    const inputPassword: string = "foo_bar_password";

    mockGetUserByEmailQueryChain([]);

    // Act
    const result = await loginUserService(inputEmail, inputPassword);

    // Assert
    expect(result).toStrictEqual({
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    });
    expect(verifyPassword).not.toHaveBeenCalled();
    expect(generateToken).not.toHaveBeenCalled();
  });

  test("return appropriate status code and error message when password does not match", async () => {
    // Arrange
    const inputEmail: string = "foo_bar@example.com";
    const inputPassword: string = "wrong_foo_bar_password";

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

    const selectMocks = mockGetUserByEmailQueryChain([fakeUserData]);
    vi.mocked(verifyPassword).mockReturnValue(false);

    // Act
    const result = await loginUserService(inputEmail, inputPassword);

    // Assert
    expect(result).toStrictEqual({
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    });
    expect(selectMocks.select).toHaveBeenCalledOnce();
    expect(selectMocks.limit).toHaveBeenCalledWith(1);
    expect(verifyPassword).toHaveBeenCalledWith(
      inputPassword,
      fakeUserData.password,
    );
    expect(generateToken).not.toHaveBeenCalled();
  });
});
