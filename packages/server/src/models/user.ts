import { db, saveDb } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  address: string;
}


export class User {
  // Register a new customer account
  static register(
    name: string,
    email: string,
    password: string,
    address: string
  ): { success: true; user: UserRecord } | { success: false; error: string } {
    // Validate inputs
    if (!name || name.trim().length < 2) {
      return { success: false, error: "Name must be at least 2 characters." };
    }

    if (!email || !email.includes("@") || !email.includes(".")) {
      return { success: false, error: "Please enter a valid email address." };
    }

    if (!password || password.trim().length < 6) {
      return { success: false, error: "Password must be at least 6 characters." };
    }

    const normalisedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const existing = db
      .select()
      .from(users)
      .where(eq(users.email, normalisedEmail))
      .get();

    if (existing) {
      return { success: false, error: "An account with this email already exists." };
    }

    // Create user record
    const result = db
      .insert(users)
      .values({
        name: name.trim(),
        email: normalisedEmail,
        passwordHash: password.trim(),
        role: "customer",
        address: address.trim(),
      })
      .returning()
      .get();

    saveDb();

    return {
      success: true,
      user: {
        id: result.id,
        name: result.name,
        email: result.email,
        role: result.role as "customer" | "admin",
        address: result.address ?? "",
      },
    };
  }

  // Authenticate a user by email and password
  static login(
    email: string,
    password: string
  ): { success: true; user: UserRecord } | { success: false; error: string } {
    if (!email || !password) {
      return { success: false, error: "Email and password are required." };
    }

    const normalisedEmail = email.trim().toLowerCase();

    const user = db
      .select()
      .from(users)
      .where(eq(users.email, normalisedEmail))
      .get();

    if (!user || user.passwordHash !== password.trim()) {
      return { success: false, error: "Invalid email or password." };
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as "customer" | "admin",
        address: user.address ?? "",
      },
    };
  }

  // Retrieve a user by their ID
  static findById(id: number): UserRecord | null {
    const user = db.select().from(users).where(eq(users.id, id)).get();

    if (!user) return null;

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role as "customer" | "admin",
      address: user.address ?? "",
    };
  }

  // Check whether a user has the admin role
  static isAdmin(user: UserRecord): boolean {
    return user.role === "admin";
  }
}
