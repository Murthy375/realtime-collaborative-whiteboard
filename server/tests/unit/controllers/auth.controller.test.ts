// vitest
import { test, expect, suite, vi, beforeEach } from "vitest";

// controllers for testing
import { registerUserController } from "../../../src/controllers/auth.controller";

// services for testing
import { registerUserService } from "../../../src/services/auth.service";

// mocking services
vi.mock("../../../src/services/auth.service", () => ({
  registerUserService: vi.fn(),
}));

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
