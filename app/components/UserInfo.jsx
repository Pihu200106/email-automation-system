"use client";

import { signIn, signOut, useSession } from "next-auth/react";

export default function UserInfo() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <p>Loading...</p>;
  }

  if (!session) {
    return (
      <button
        onClick={() => signIn("google")}
        className="bg-black text-white px-4 py-2 rounded"
      >
        Sign in with Google
      </button>
    );
  }

  return (
    <div className="border p-4 rounded bg-gray-50 space-y-2">
      <p className="font-semibold">Logged in as</p>
      <p>{session.user.name}</p>
      <p className="text-sm text-gray-600">{session.user.email}</p>

      <button
        onClick={() => signOut()}
        className="text-red-600 text-sm"
      >
        Sign out
      </button>
    </div>
  );
}
