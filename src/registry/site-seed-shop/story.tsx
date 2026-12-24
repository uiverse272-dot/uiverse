import { SiteLink } from "../_site/router";

export function Story() {
  return (
    <section>
      <div className="seed-w seed-pg">
        <h1>A drum, a barn and a lot of envelopes</h1>
        <div className="seed-story">
          <div>
            <p>
              In 1983 Oda Prent bought a barn to practise the drums where nobody could hear. The garden behind it had been left alone for
              thirty years, and it was full of vegetables nobody sold any more.
            </p>
            <p>She put the seeds in old envelopes and swapped them for cymbals. The swapping went better than the drumming.</p>
            <p>
              Today nine of us grow, dry, sieve and pack every seed on the same four fields. Oda still plays on Fridays. We still can&apos;t
              hear her, which was the point.
            </p>
            <SiteLink className="seed-btn" to="shop">
              See what we grow
            </SiteLink>
          </div>
          <svg viewBox="0 0 600 460" aria-hidden="true">
            <path fill="#8fc7d8" d="M0 0h600v460H0z" />
            <circle cx="480" cy="90" r="46" fill="#ffd34d" />
            <path d="M0 300q150-70 300-20t300-20v200H0z" fill="#79a94f" />
            <path d="M150 330V190l110-80 110 80v140z" fill="#e5402b" />
            <path d="M130 200l130-96 130 96-14 14-116-86-116 86z" fill="#1f3320" />
            <path d="M220 330v-90h80v90z" fill="#fff3d6" />
            <path d="M220 240l80 90M300 240l-80 90" stroke="#e5402b" strokeWidth="7" />
            <path d="M0 360q300-60 600 0v100H0z" fill="#4d7f3a" />
            <g stroke="#8a5a34" strokeWidth="13" strokeLinecap="round">
              <path d="M30 440q270-60 540 0M80 410q220-40 440 0" />
            </g>
            <g fill="#bfe06a">
              <path d="M90 416q-16-28 0-40 16 12 0 40zM170 402q-16-28 0-40 16 12 0 40zM430 402q-16-28 0-40 16 12 0 40zM510 416q-16-28 0-40 16 12 0 40z" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
