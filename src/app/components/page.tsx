import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export const metadata: Metadata = { title: "结构组件" };

/** 结构轴暂时只挂一个占位状态，不展示分类与统计。 */
export default function ComponentsIndexPage() {
  return (
    <div className="page">
      <SiteHeader />
      <main className="page__main">
        <section className="shell under-construction">
          <p className="under-construction__title">小世界正在装修中</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
