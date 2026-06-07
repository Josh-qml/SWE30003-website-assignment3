import { z } from "zod";

export const loginSchema = z.object({
	email: z.string().min(1, "Email is required").email("Enter a valid email"),
	password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
	.object({
		name: z
			.string()
			.min(1, "Name is required")
			.min(2, "Name must be at least 2 characters"),
		email: z.string().min(1, "Email is required").email("Enter a valid email"),
		password: z
			.string()
			.min(1, "Password is required")
			.min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string().min(1, "Please confirm your password"),
		address: z
			.string()
			.min(1, "Address is required")
			.min(5, "Address must be at least 5 characters"),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords do not match",
		path: ["confirmPassword"],
	});

export const checkoutSchema = z.object({
	address: z
		.string()
		.min(1, "Address is required")
		.min(5, "Address must be at least 5 characters"),
});
