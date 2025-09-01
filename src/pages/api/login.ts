import { getAuth } from "firebase-admin/auth";
import { app } from "@/lib/firebase-admin";
import { NextApiRequest, NextApiResponse } from "next";
import { serialize } from "cookie";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const { token } = req.body;

  if (!token) {
    return res.status(400).send("ID token is required.");
  }

  // Set session expiration to 5 days.
  const expiresIn = 60 * 60 * 24 * 5 * 1000;

  try {
    const sessionCookie = await getAuth(app).createSessionCookie(token, {
      expiresIn,
    });

    const cookie = serialize("session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: expiresIn,
      path: "/",
    });

    res.setHeader("Set-Cookie", cookie);
    res.status(200).send("Session created.");
  } catch (error) {
    console.error("Error creating session cookie:", error);
    res.status(401).send("Unauthorized request.");
  }
}
