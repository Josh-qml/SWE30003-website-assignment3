import {
	createContext,
	useContext,
	useState,
	useCallback,
	useEffect,
	type ReactNode,
} from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/data/api";

interface AuthUser {
	id: number;
	name: string;
	email: string;
	role: "customer" | "admin";
	address: string;
}

interface AuthContextValue {
	user: AuthUser | null;
	isLoading: boolean;
	isCheckingSession: boolean;
	login: (email: string, password: string) => Promise<void>;
	register: (
		name: string,
		email: string,
		password: string,
		address: string,
	) => Promise<void>;
	logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<AuthUser | null>(null);
	const [isCheckingSession, setIsCheckingSession] = useState(true);
	const queryClient = useQueryClient();

	useEffect(() => {
		api.auth
			.me()
			.then((data) => setUser(data as AuthUser))
			.catch(() => setUser(null))
			.finally(() => setIsCheckingSession(false));
	}, []);

	const loginMutation = useMutation({
		mutationFn: ({ email, password }: { email: string; password: string }) =>
			api.auth.login(email, password),
		onSuccess: (data) => {
			setUser(data as AuthUser);
			queryClient.invalidateQueries({ queryKey: ["cart"] });
		},
	});

	const registerMutation = useMutation({
		mutationFn: ({
			name,
			email,
			password,
			address,
		}: {
			name: string;
			email: string;
			password: string;
			address: string;
		}) => api.auth.register(name, email, password, address),
		onSuccess: (data) => {
			setUser(data as AuthUser);
			queryClient.invalidateQueries({ queryKey: ["cart"] });
		},
	});

	const logoutMutation = useMutation({
		mutationFn: () => api.auth.logout(),
		onSuccess: () => {
			setUser(null);
			queryClient.clear();
		},
	});

	const login = useCallback(
		async (email: string, password: string) => {
			await loginMutation.mutateAsync({ email, password });
		},
		[loginMutation],
	);

	const register = useCallback(
		async (name: string, email: string, password: string, address: string) => {
			await registerMutation.mutateAsync({ name, email, password, address });
		},
		[registerMutation],
	);

	const logout = useCallback(async () => {
		await logoutMutation.mutateAsync();
	}, [logoutMutation]);

	const isLoading =
		loginMutation.isPending ||
		registerMutation.isPending ||
		logoutMutation.isPending;

	return (
		<AuthContext.Provider
			value={{ user, isLoading, isCheckingSession, login, register, logout }}
		>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used within AuthProvider");
	return ctx;
}
