"use client";

import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import { useDay } from "./days";
import "./site.css";

export function HirafLayout({ children }: { children: ReactNode }) {
  const [day] = useDay();
  return (
    <div className="uv-hiraf" data-site data-day={day} lang="ar" dir="rtl">
      <header>
        <div className="hiraf-w">
          <SiteLink className="hiraf-logo" to="home">
            ملتقى الحرف
          </SiteLink>
          <nav aria-label="الرئيسية">
            <SiteLink to="program">البرنامج</SiteLink>
            <SiteLink to="speakers">المتحدثون</SiteLink>
            <SiteLink to="place">المكان</SiteLink>
            <SiteLink to="tickets">التذاكر</SiteLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="hiraf-w">
          <span>ملتقى الحرف، صفاقس، ١٢ إلى ١٤ نوفمبر</span>
          <span>النقطة وحدة القياس، منذ ابن مقلة</span>
        </div>
      </footer>
    </div>
  );
}
