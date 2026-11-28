import { z, email, string } from "zod";

export const registerUserValidationSchema = z.object({
  name: string().min(1, "Name is required"),
  fname: string().min(1, "First name is required"),
  lname: string().optional(),
  email: email("Invalid email address"),
  password: string().min(6, "Password must be at least 6 characters long"),
});
