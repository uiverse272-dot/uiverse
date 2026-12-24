import { SiteLink } from "../_site/router";

export function FirstTime() {
  return (
    <section>
      <div className="climb-w climb-pg">
        <h1>Your first time</h1>
        <p>Two hours is plenty. Your arms will agree.</p>
        <ol className="climb-steps">
          <li>
            <h3>Sign in</h3>
            <p>One short form about safety. Bring anything with your name on it.</p>
          </li>
          <li>
            <h3>Get shoes</h3>
            <p>They should feel snug, not painful. Swap them as often as you like.</p>
          </li>
          <li>
            <h3>Learn to fall</h3>
            <p>Half an hour with one of us on the low wall. Falling well comes first.</p>
          </li>
          <li>
            <h3>Climb</h3>
            <p>Start on the white holds. Someone will cheer. It&apos;s that sort of place.</p>
          </li>
        </ol>
        <div className="climb-two">
          <div className="climb-qa">
            <h2 style={{ marginBottom: "18px" }}>Things people ask</h2>
            <details>
              <summary>Do I need to be strong?</summary>
              <p>No. Climbing is mostly standing on your feet. People who try to pull themselves up get tired first.</p>
            </details>
            <details>
              <summary>What do I wear?</summary>
              <p>Anything you could sit on the floor in. Take your rings off.</p>
            </details>
            <details>
              <summary>Can I come alone?</summary>
              <p>Yes. About half of the people here did. The low walls need no partner and no rope.</p>
            </details>
            <details>
              <summary>From what age?</summary>
              <p>Four, with an adult who stays close. From fourteen they can come by themselves once a parent has signed.</p>
            </details>
          </div>
          <div className="climb-where">
            <h2>Come and find us</h2>
            <p style={{ marginTop: "12px" }}>Unit 4, the old bottle works, Canal Road. The door is the one covered in chalk.</p>
            <dl>
              <div>
                <dt>Monday to Friday</dt>
                <dd>7:00 to 22:30</dd>
              </div>
              <div>
                <dt>Saturday, Sunday</dt>
                <dd>9:00 to 20:00</dd>
              </div>
            </dl>
            <SiteLink className="climb-btn" to="classes" style={{ marginTop: "22px" }}>
              Find a beginner class
            </SiteLink>
          </div>
        </div>
      </div>
    </section>
  );
}
