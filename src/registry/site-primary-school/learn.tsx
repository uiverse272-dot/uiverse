"use client";

import { AnotherAge, Bit, ages, useAge } from "./ages";

/** What most children can do by July, for each of the `ages`. */
const can = [
  [
    "Write their name, and yours",
    "Count twenty of anything, including snails",
    "Put on a coat without help, usually the right way round",
    "Wait for a turn, on a good day",
  ],
  ["Read a chapter book under the covers", "Know the tables up to ten, and why they work", "Swim one length", "Say sorry first"],
  [
    "Write an argument you'll lose",
    "Cook a lunch for four with a budget",
    "Plan a trip on the bus, there and back",
    "Look after somebody smaller",
  ],
];
const teachers = [
  { name: "Miss Abara", about: "Taught here for eleven years. Can do the voice of every animal in the box." },
  { name: "Mr Lindholm", about: "Was a carpenter first, which is why the class has its own bench." },
  { name: "Mrs Quill", about: "Runs the school paper. Has never once accepted 'it was fun' as a sentence." },
];

export function Learning() {
  const [age] = useAge();
  return (
    <section>
      <div className="tallow-w tallow-pg">
        <h1>By the end of the year</h1>
        <p className="tallow-lead">
          Not a list of targets. Just the things most children aged <span className="tallow-yr">{ages[age].years}</span> can do by July.
        </p>
        <AnotherAge />
        <div className="tallow-learn">
          <ul className="tallow-can">
            {can[age].map((thing, n) => (
              <li key={thing}>
                <Bit n={n + age} />
                <span>{thing}</span>
              </li>
            ))}
          </ul>
          <div className="tallow-teach">
            <h2>{teachers[age].name}</h2>
            <p>{teachers[age].about}</p>
            <p>{`${ages[age].year}, one class of twenty-four.`}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
