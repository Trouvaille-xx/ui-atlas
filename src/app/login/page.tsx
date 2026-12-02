import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/login-form";
import { isAdminAuthenticated } from "@/components/admin/session";
import styles from "@/components/admin/admin.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "登录",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await isAdminAuthenticated()) redirect("/admin");

  return (
    <main className={styles.loginPage}>
      <div className={`${styles.loginCard} rise`}>
        <Link href="/" className="brand" aria-label="UI Atlas 首页">
          <span className="brand__mark">
            <span className="brand__dot" aria-hidden="true" />
            UI Atlas
          </span>
          <span className="brand__zh">交互组件图鉴</span>
        </Link>

        <div className={styles.loginHead}>
          <p className="eyebrow">admin · 登录</p>
          <h1 className={styles.loginTitle}>后台登录</h1>
        </div>

        <LoginForm />

        <p className={styles.loginFoot}>
          <Link href="/">返回图鉴</Link>
        </p>
      </div>
    </main>
  );
}
