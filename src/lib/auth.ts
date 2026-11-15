// src/lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        console.log("\n==========================================");
        console.log(`📧 CÓDIGO DE VERIFICACIÓN (${type})`);
        console.log(`👤 Para: ${email}`);
        console.log(`🔑 CÓDIGO (4 dígitos): ${otp}`);
        console.log("==========================================\n");
      },
      otpLength: 4, // <-- Ajustado a 4 números
      expiresIn: 300,
    }),
  ],
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db.insert(schema.clientes).values({
            userId: user.id,
            nombre: user.name,
            email: user.email,
          });
        },
      },
    },
  },
});