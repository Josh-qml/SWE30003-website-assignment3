import { Outlet, Link } from "@tanstack/react-router";
import { ShoppingCart, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart";
import { useAuth } from "@/context/auth";

const NAV_LINKS = [
	{ to: "/" as const, label: "Catalog" },
	{ to: "/admin" as const, label: "Admin" },
];

export function Layout() {
	const { itemCount } = useCart();
	const { user, logout } = useAuth();

	return (
		<div className="min-h-screen flex flex-col">
			<header className="border-b">
				<div className="container mx-auto flex h-14 items-center px-4">
					<Link to="/" className="font-bold text-lg mr-8">
						Bookstore
					</Link>
					<nav className="flex items-center gap-6 flex-1">
						{NAV_LINKS.map((link) => (
							<Link
								key={link.to}
								to={link.to}
								className="[&.active]:text-neutral-900 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
							>
								{link.label}
							</Link>
						))}
					</nav>
					<div className="flex items-center gap-3">
						<Link to={user ? "/cart" : "/login"}>
							<Button variant="outline" size="sm" className="relative">
							<ShoppingCart className="h-4 w-4" />
							{user ? "Cart" : "Log in"}
								{user && itemCount > 0 && (
									<span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-neutral-900 text-white text-xs flex items-center justify-center">
										{itemCount}
									</span>
								)}
							</Button>
						</Link>
						{user ? (
							<div className="flex items-center gap-2">
								<span className="text-sm text-neutral-500">{user.name}</span>
								<Button variant="ghost" size="sm" onClick={logout}>
									<LogOut className="h-4 w-4 mr-1" />
									Log out
								</Button>
							</div>
						) : (
							<Link to="/login">
								<Button variant="outline" size="sm">
									<LogIn className="h-4 w-4 mr-1" />
									Log in
								</Button>
							</Link>
						)}
					</div>
				</div>
			</header>
			<main className="flex-1 container mx-auto px-4 py-6">
				<Outlet />
			</main>
			<footer className="border-t py-6">
				<div className="container mx-auto px-4 text-center text-sm text-neutral-500">
					Bookstore &copy; {new Date().getFullYear()}
				</div>
			</footer>
		</div>
	);
}