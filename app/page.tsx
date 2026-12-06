import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import LabelLensDashboard from "@/components/LabelLensDashboard";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

async function AuthenticatedDashboardGate() {
  await connection();
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(sessionToken);

  if (!user) {
    redirect("/login");
  }

  return <LabelLensDashboard initialUser={user} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen ambient-mesh-bg" />}>
      <AuthenticatedDashboardGate />
    </Suspense>
  );
}
