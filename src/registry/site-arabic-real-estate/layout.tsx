import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function ShurfaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-shurfa" data-site lang="ar" dir="rtl">
      <header>
        <div className="shurfa-w">
          <SiteLink className="shurfa-logo" to="home">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <path d="M4 18a16 16 0 0 1 32 0z" fill="#ff9a7d" />
              <path d="M4 22h32v4H4zM7 26h4v10H7zM15 26h4v10h-4zM23 26h4v10h-4zM30 26h4v10h-4z" fill="#12304a" />
            </svg>
            شُرفة
          </SiteLink>
          <nav aria-label="الرئيسية">
            <SiteLink to="flats">الشقق</SiteLink>
            <SiteLink to="area">الحي</SiteLink>
            <SiteLink className="shurfa-btn" to="visit">
              احجز زيارة
            </SiteLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="shurfa-w">
          <span>شُرفة للتطوير، شارع الفنار، الإسكندرية</span>
          <span>المكتب مفتوح من السبت إلى الخميس، ١٠ إلى ٨</span>
        </div>
      </footer>
    </div>
  );
}
