import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { name?: string | null; role?: string | null } | undefined;

  return (
    <AdminShell userName={user?.name} userRole={user?.role}>
      {children}
    </AdminShell>
  );
}
