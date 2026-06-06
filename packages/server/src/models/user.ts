import { db } from "../db/index.js"
import { users } from "../db/schema.js"
import { eq } from "drizzle-orm"

export interface UserRecord {
    id: number;
    name: string;
    email: string;
    role: "customer" | "admin";
    address: string;
}

export abstract class User {
    readonly id: number;
    readonly name: string;
    readonly email: string;
    readonly address: string;

    protected constructor(record: UserRecord) {
        this.id = record.id;
        this.name = record.name;
        this.email = record.email;
        this.address = record.address;
    }

    abstract getRole(): "customer" | "admin";

    // find user by ID
    static findUserById(id: number): UserRecord | null {
        
        const user = db.select().from(users).where(eq(users.id, id)).get();
        
        if (!user) return null;
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            address: user.address ?? "",

        };
    }

    // Authenticate user log in detail
    static login(email: string, password: string
    ): {success: true; record:UserRecord} |{success: false; error: string}{
        if (!email || !password) {
            return {success: false, error: "Email or Password is required"}
        }

        const normEmail = email.trim().toLowerCase();
        const user = db.select().from(users).where(eq(users.email, normEmail)).get();

        if (!user || user.passwordHash !== password.trim()) {
            return {success: false, error: "Invalid email or password."}
        }

        return{
            success: true,
            record: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                address: user.address ?? "",
            }
        }
    }

    // Check if email exist in database
    static emailExists(email: string): boolean{
        return !!db.select().from(users).where(eq(users.email, email)).get();
    }
}