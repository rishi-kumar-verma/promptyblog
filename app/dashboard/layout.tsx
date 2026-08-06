import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/dashboard");
  // Admins can still access nested creator routes (write, edit posts).
  // Only the /dashboard root page redirects admins to /admin (handled in page.tsx).
  return <>{children}</>;
}
