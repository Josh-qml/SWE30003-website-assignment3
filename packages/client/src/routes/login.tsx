import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth";
import { loginSchema } from "@/lib/validations";

function LoginPage() {
	const { login, isLoading } = useAuth();
	const navigate = useNavigate();
	const [serverError, setServerError] = useState("");

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		validators: {
			onChange: loginSchema,
		},
		onSubmit: async ({ value }) => {
			try {
				await login(value.email, value.password);
				navigate({ to: "/" });
			} catch (err) {
				setServerError(err instanceof Error ? err.message : "Login failed");
			}
		},
	});

	return (
		<div className="max-w-md mx-auto">
			<Card>
				<CardHeader>
					<CardTitle>Log In</CardTitle>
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
										placeholder="Your password"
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
							{isLoading ? "Logging in..." : "Log In"}
						</Button>
					</form>
					<p className="text-sm text-neutral-500 mt-4 text-center">
						Don&apos;t have an account?{" "}
						<Link to="/register" className="underline text-neutral-900">
							Register
						</Link>
					</p>
				</CardContent>
			</Card>
		</div>
	);
}

export const Route = createFileRoute("/login")({
	component: LoginPage,
});