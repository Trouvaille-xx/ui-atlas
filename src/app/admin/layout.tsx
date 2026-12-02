import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminHeader from "@/components/admin/admin-header";
import { isAdminAuthenticated } from "@/components/admin/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "后台",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdminAuthenticated())) redirect("/login");

  return (
    <div className="page">
      <AdminHeader />
      <main className="page__main">
        <div className="shell admin-shell">{children}</div>
      </main>
    </div>
  );
}
