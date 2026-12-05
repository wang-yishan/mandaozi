"use client";

import { jwtClient, phoneNumberClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [phoneNumberClient(), jwtClient()],
});

export type AuthClientSession = typeof authClient.$Infer.Session;
