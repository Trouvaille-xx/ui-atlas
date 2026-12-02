import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export default function NotFound() {
  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell shell--narrow section" style={{ paddingBlockStart: "5rem" }}>
          <p className="eyebrow">404 · not found</p>
          <h1 className="display--sm" style={{ fontFamily: "var(--font-display)", fontWeight: 400, marginBlock: "1rem" }}>
            这一页还没有长出来
          </h1>
          <p className="lede">
            要的条目可能被改名、还没发布，或者只是链接打错了一个字符。
          </p>
          <div className="cluster" style={{ marginBlockStart: "2rem" }}>
            <Link href="/browse" className="btn btn--primary">
              去全部条目
            </Link>
            <Link href="/" className="btn btn--ghost">
              回首页
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
