import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth";
import { registerSchema } from "@/lib/validations";

function RegisterPage() {
	const { register, isLoading } = useAuth();
	const navigate = useNavigate();
	const [serverError, setServerError] = useState("");

	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
			address: "",
		},
		validators: {
			onChange: registerSchema,
		},
		onSubmit: async ({ value }) => {
			try {
				await register(value.name, value.email, value.password, value.address);
				navigate({ to: "/" });
			} catch (err) {
				setServerError(
					err instanceof Error ? err.message : "Registration failed",
				);
			}
		},
	});

	return (
		<div className="max-w-md mx-auto">
			<Card>
				<CardHeader>
					<CardTitle>Create Account</CardTitle>
				</CardHeader>
				<CardContent>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
						className="space-y-4"
					>
						{serverError && (
							<p className="text-sm text-red-600">{serverError}</p>
						)}
						<form.Field name="name">
							{(field) => (
								<div className="space-y-2">
									<label htmlFor="name" className="text-sm font-medium">
										Name
									</label>
									<Input
										id="name"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Your name"
									/>
									{field.state.meta.errors[0] && (
										<p className="text-sm text-red-600">
											{field.state.meta.errors[0]?.message}
										</p>
									)}
								</div>
							)}
						</form.Field>
						<form.Field name="email">
							{(field) => (
								<div className="space-y-2">
									<label htmlFor="email" className="text-sm font-medium">
										Email
									</label>
									<Input
										id="email"
										type="email"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="you@example.com"
									/>
									{field.state.meta.errors[0] && (
										<p className="text-sm text-red-600">
											{field.state.meta.errors[0]?.message}
										</p>
									)}
								</div>
							)}
						</form.Field>
						<form.Field name="password">
							{(field) => (
								<div className="space-y-2">
									<label htmlFor="password" className="text-sm font-medium">
										Password
									</label>
									<Input
										id="password"
										type="password"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Min 8 characters"
									/>
									{field.state.meta.errors[0] && (
										<p className="text-sm text-red-600">
											{field.state.meta.errors[0]?.message}
										</p>
									)}
								</div>
							)}
						</form.Field>
						<form.Field name="confirmPassword">
							{(field) => (
								<div className="space-y-2">
									<label
										htmlFor="confirmPassword"
										className="text-sm font-medium"
									>
										Confirm Password
									</label>
									<Input
										id="confirmPassword"
										type="password"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Re-enter your password"
									/>
									{field.state.meta.errors[0] && (
										<p className="text-sm text-red-600">
											{field.state.meta.errors[0]?.message}
										</p>
									)}
								</div>
							)}
						</form.Field>
						<form.Field name="address">
							{(field) => (
								<div className="space-y-2">
									<label htmlFor="address" className="text-sm font-medium">
										Address
									</label>
									<Input
										id="address"
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="123 Main St, City, State"
									/>
									{field.state.meta.errors[0] && (
										<p className="text-sm text-red-600">
											{field.state.meta.errors[0]?.message}
										</p>
									)}
								</div>
							)}
						</form.Field>
						<Button type="submit" className="w-full" disabled={isLoading}>
							{isLoading ? "Creating account..." : "Register"}
						</Button>
					</form>
					<p className="text-sm text-neutral-500 mt-4 text-center">
						Already have an account?{" "}
						<Link to="/login" className="underline text-neutral-900">
							Log in
						</Link>
					</p>
				</CardContent>
			</Card>
		</div>
	);
}

export const Route = createFileRoute("/register")({
	component: RegisterPage,
});