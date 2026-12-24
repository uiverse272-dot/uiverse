import { SiteLink } from "../_site/router";

export function Story() {
  return (
    <section>
      <div className="simat-w simat-pg">
        <h1>بدأنا بقِدر واحد</h1>
        <div className="simat-tale">
          <div>
            <p>
              كانت أمي تطبخ كل خميس لأربعة، فيأتي أربعة عشر. لم تسأل يومًا من دعا الباقين، بل كانت تزيد الأرز وتفرش سِماطًا ثانيًا على الأرض.
            </p>
            <p>
              حين فتحنا المطعم في ٢٠١٧ أحضرنا القِدر نفسه والعادة نفسها. ما زالت تأتي كل صباح لتذوق اليخنة وتقول إنها تحتاج ليمونًا، وهي دائمًا
              على حق.
            </p>
            <p>لا نعرف كم وصفة لدينا، فهي لم تكتب واحدة منها.</p>
            <SiteLink className="simat-btn" to="book">
              تعال وتذوق
            </SiteLink>
          </div>
          <svg viewBox="0 0 600 480" aria-hidden="true">
            <path fill="#eda31d" d="M0 0h600v480H0z" />
            <path fill="#7d1730" d="M0 360h600v120H0z" />
            <path d="M60 0v150a70 70 0 0 0 140 0V0z" fill="#f6ead2" />
            <path d="M74 0v148a56 56 0 0 0 112 0V0z" fill="#6fa7a5" />
            <path d="M160 250h280l-22 130q-6 20-26 20H208q-20 0-26-20z" fill="#2b1218" />
            <path d="M146 236h308v24H146zM126 270h40v16h-40zM434 270h40v16h-40z" fill="#2b1218" />
            <path d="M190 236q110-60 220 0z" fill="#a8b95f" />
            <path
              d="M250 200q-24-30 0-56t0-56M300 190q-24-30 0-56t0-56M350 200q-24-30 0-56t0-56"
              fill="none"
              stroke="#fffaf0"
              strokeWidth="11"
              strokeLinecap="round"
            />
            <path d="M190 400h220v14H190z" fill="#fffaf0" />
          </svg>
        </div>
      </div>
    </section>
  );
}
