export function Place() {
  return (
    <section>
      <div className="hiraf-w hiraf-pg">
        <h1>معمل النسيج القديم</h1>
        <p className="hiraf-lead">كان ينسج القماش حتى ١٩٨٨. بقيت الأنوال في مكانها، ووضعنا الكراسي بينها.</p>
        <div className="hiraf-place">
          <svg viewBox="0 0 800 460" aria-hidden="true">
            <path d="M0 400h800v60H0z" fill="#1f1611" />
            <path d="M60 400V210l110-80v80l110-80v80l110-80v80l110-80v270z" fill="#fff6e2" />
            <path d="M500 400V60h60v340z" fill="#fff6e2" />
            <path d="M500 90h60v26h-60z" fill="#1f1611" />
            <path d="M560 400V240h180v160z" fill="#fff6e2" />
            <g fill="var(--hiraf-day)">
              <path d="M90 400v-90a30 30 0 0 1 60 0v90zM190 270h56v60h-56zM300 270h56v60h-56zM410 270h56v60h-56zM590 280h50v50h-50zM664 280h50v50h-50z" />
              <path d="M190 350h56v50h-56zM300 350h56v50h-56zM410 350h56v50h-56z" />
            </g>
            <g fill="none" stroke="#fff6e2" strokeWidth="14" strokeLinecap="round">
              <path d="M530 44q-10-26 12-34" />
            </g>
            <g fill="#fff6e2">
              <path d="M620 226l14-14 14 14-14 14zM654 226l14-14 14 14-14 14zM637 206l14-14 14 14-14 14z" />
            </g>
          </svg>
          <dl>
            <div>
              <dt>كيف تصل</dt>
              <dd>ربع ساعة مشيًا من محطة القطار. اتبع النقاط المرسومة على الرصيف.</dd>
            </div>
            <div>
              <dt>أين تنام</dt>
              <dd>اتفقنا مع ثلاثة بيوت ضيافة قريبة. اكتب لنا بعد الحجز ونرسل الأسعار.</dd>
            </div>
            <div>
              <dt>الوصول</dt>
              <dd>كل القاعات في الدور الأرضي، وهناك مترجم للغة الإشارة في القاعة الكبيرة.</dd>
            </div>
            <div>
              <dt>الأبواب</dt>
              <dd>تُفتح الثامنة والنصف. القهوة قبل ذلك بقليل.</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
