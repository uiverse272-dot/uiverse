import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function SimatLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-simat" data-site lang="ar" dir="rtl">
      <header>
        <SiteLink className="simat-logo" to="home">
          سِماط
        </SiteLink>
        <nav aria-label="الرئيسية" style={{ display: "contents" }}>
          <SiteLink to="menu">القائمة</SiteLink>
          <SiteLink to="story">حكايتنا</SiteLink>
          <SiteLink className="simat-btn" to="book">
            احجز طاولة
          </SiteLink>
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <div className="simat-w">
          <span>سِماط، درج الكلحة ٧، عمّان</span>
          <span dir="ltr">06 555 0170</span>
        </div>
      </footer>
    </div>
  );
}
