// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// types
import { FakeUserData } from "../../types/auth.types";

// services
import {
  registerUserService,
  loginUserService,
} from "../../../src/services/auth.service";

// mocking services
vi.mock("../../../src/services/auth.service", () => ({
  registerUserService: vi.fn(),
  loginUserService: vi.fn(),
}));

// controllers
import {
  registerUserController,
  loginUserController,
} from "../../../src/controllers/auth.controller";

// mock `registerUserContoller` response
function mockRegisterUserContollerResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };

  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);

  return res;
}

suite("registerUserContoller suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return status code 201 and created user data", async () => {
    // Arrange, user input and fake user
    const input = {
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      password: "foo_bar_passwd",
    };

    const now = new Date("2026-11-28T00:00:00.000Z");
    const fakeCreatedUser = {
      id: "user_02",
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      createdAt: now,
      updatedAt: now,
    };

    // tell what the mocked service to return
    vi.mocked(registerUserService).mockResolvedValue(fakeCreatedUser as never);

    const req = { body: input } as never;
    const res = mockRegisterUserContollerResponse();
    const next = vi.fn();

    // Act
    await registerUserController(req, res as never, next);

    // Assert
    expect(registerUserService).toHaveBeenCalledOnce();
    expect(registerUserService).toHaveBeenCalledWith(input);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        user: fakeCreatedUser,
      }),
    );
  });

  test("return conflict status and error when email already exists", async () => {
    // Arrange, the fake user data
    const input = {
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      password: "foo_bar_passwd",
    };

    // simulate email already exists in which case service returns `null`
    vi.mocked(registerUserService).mockResolvedValue(null);

    const req = { body: input } as never;
    const res = mockRegisterUserContollerResponse();
    const next = vi.fn();

    // Act
    await registerUserController(req, res as never, next);

    // Assert
    expect(registerUserService).toHaveBeenCalledWith(input);
    expect(res.status).toHaveBeenCalledWith(409);
  });
});

// mock `loginUserController` response
function mockLoginUserControllerResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
    cookie: vi.fn(),
  };

  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  res.cookie.mockReturnValue(res);

  return res;
}

suite("loginUserController suite", () => {
  // resets call counts and history before every run
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("return success status code, store tokens as cookies and user data", async () => {
    // Arrange
    type LoginUserReqBody = {
      email: string;
      password: string;
    };

    const loginUserReqBody: LoginUserReqBody = {
      email: "foo_bar@example.com",
      password: "foo_bar_password",
    };

    const accessToken: string = "some_access_token";
    const refreshToken: string = "some_refresh_token";

    const now = new Date("2026-11-28T00:00:00.000Z");
    const user: FakeUserData = {
      id: "foo_bar_01",
      name: "foo_bar",
      fname: "Foo",
      lname: "Bar",
      email: "foo_bar@example.com",
      createdAt: now,
      updatedAt: now,
    };

    type LoginUserServiceReturnData = {
      accessToken: string;
      refreshToken: string;
      user: FakeUserData;
    };
    const loginUserServiceReturnData: LoginUserServiceReturnData = {
      accessToken,
      refreshToken,
      user,
    };

    vi.mocked(loginUserService).mockResolvedValue({
      success: true,
      data: loginUserServiceReturnData,
    });

    const req = { body: loginUserReqBody } as never;
    const res = mockLoginUserControllerResponse();
    const next = vi.fn();

    // Act
    await loginUserController(req, res as never, next);

    // Assert
    expect(loginUserService).toHaveBeenCalledOnce();
    expect(loginUserService).toHaveBeenCalledWith(
      loginUserReqBody.email,
      loginUserReqBody.password,
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Login successful",
      data: user,
    });
    expect(res.cookie).toHaveBeenCalledTimes(2);
    expect(res.cookie).toHaveBeenCalledWith(
      "accessToken",
      accessToken,
      expect.objectContaining({ httpOnly: true }),
    );
    expect(res.cookie).toHaveBeenCalledWith(
      "refreshToken",
      refreshToken,
      expect.objectContaining({ httpOnly: true }),
    );
  });

  test("return 401 unauthorized when credentials are invalid", async () => {
    // Arrange
    type LoginUserReqBody = {
      email: string;
      password: string;
    };

    const loginUserReqBody: LoginUserReqBody = {
      email: "foo_bar@example.com",
      password: "foo_bar_password",
    };

    vi.mocked(loginUserService).mockResolvedValue({
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    });

    const req = { body: loginUserReqBody } as never;
    const res = mockLoginUserControllerResponse();
    const next = vi.fn();

    // Act
    await loginUserController(req, res as never, next);

    // Assert
    expect(loginUserService).toHaveBeenCalledOnce();
    expect(loginUserService).toHaveBeenCalledWith(
      loginUserReqBody.email,
      loginUserReqBody.password,
    );
    expect(res.cookie).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      },
    });
  });
});
