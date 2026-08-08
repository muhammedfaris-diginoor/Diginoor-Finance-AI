import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const resolvedSearchParams = await searchParams;
  
  async function login(formData: FormData) {
    "use server";
    const username = formData.get("username");
    const password = formData.get("password");

    if (username === "diginoor" && password === "diginoor@123") {
      const cookieStore = await cookies();
      cookieStore.set("auth", "true", { httpOnly: true, secure: true });
      redirect("/");
    } else {
      redirect("/login?error=Invalid credentials");
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
      <div className="p-8 rounded-lg shadow-lg bg-[var(--card)] w-full max-w-md border border-[var(--border)]">
        <h1 className="text-2xl font-bold text-center text-[var(--primary)] mb-6">
          Diginoor Finance AI
        </h1>
        {resolvedSearchParams?.error && (
          <div className="bg-red-500/10 text-red-500 p-3 rounded mb-4 text-sm text-center">
            {resolvedSearchParams.error}
          </div>
        )}
        <form action={login} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
              Username
            </label>
            <input
              type="text"
              name="username"
              required
              className="w-full p-2 rounded bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              className="w-full p-2 rounded bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:border-[var(--primary)]"
            />
          </div>
          <button
            type="submit"
            className="w-full p-2 rounded bg-[var(--primary)] text-[var(--primary-foreground)] font-bold hover:opacity-90 transition-opacity"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
