import { SiteLink } from "../_site/router";

export function Why() {
  return (
    <section>
      <div className="ebb-w ebb-pg">
        <h1>It was here before the town</h1>
        <div className="ebb-tale">
          <p>
            The Ebb starts under a holly tree and ends in a car park, or it did until 1998, when someone thought to dig the last mile out of
            its pipe. People came to look at it as if it were a visiting relative.
          </p>
          <p>For a few years it had trout. Then came the retail park, and trolleys, and a sort of orange foam that nobody would explain.</p>
          <p>
            In 2014 Winnie Barr, who was 71, walked in up to her waist and brought out a bicycle. She put it on the council&apos;s front
            step with a note. The next Saturday nine people came with her.
          </p>
          <p>
            There were kingfishers last spring, two of them, by the bridge with the rude writing. We&apos;ve decided to leave the writing.
            They seem to like it.
          </p>
        </div>
        <SiteLink className="ebb-b" to="days">
          Join a Saturday
        </SiteLink>
      </div>
    </section>
  );
}
