import { z, email, string } from "zod";

export const registerUserValidationSchema = z.object({
  name: string().min(1, "Name is required"),
  fname: string().min(1, "First name is required"),
  lname: string().optional(),
  email: email("Invalid email address").trim().toLowerCase(),
  password: string().min(6, "Password must be at least 6 characters long"),
});

export const loginUserValidationSchema = z.object({
  email: email("Invalid email format").trim().toLowerCase(),
  password: string().min(1, "Password is required"),
});
