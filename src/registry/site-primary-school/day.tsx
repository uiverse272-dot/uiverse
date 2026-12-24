"use client";

import { AnotherAge, Bit, ages, useAge } from "./ages";

/** One day for each of the `ages`. */
const days: { at: string; what: string; about: string }[][] = [
  [
    {
      at: "8:40",
      what: "Gate and boots",
      about: "Coat on the peg with your picture. Grown-ups may come in, and mostly leave happier than they arrived.",
    },
    { at: "9:00", what: "Carpet time", about: "One story, one song, and what day it is." },
    { at: "9:30", what: "Outside", about: "Water, sand, the mud kitchen. This is where most of the counting happens." },
    { at: "11:45", what: "Lunch", about: "Sat with a Year 6 helper who cuts up the hard bits." },
    { at: "1:00", what: "Quiet, then loud", about: "A rest on the cushions, then drums." },
    { at: "3:10", what: "Home", about: "With something wet and painted. Sorry about the car." },
  ],
  [
    { at: "8:40", what: "In by yourself", about: "Kiss at the gate if you still want one. Nobody's counting." },
    { at: "8:55", what: "Reading", about: "Twenty minutes with a book you chose. Comics count." },
    { at: "9:30", what: "Number work", about: "Times tables with a ball, then on paper." },
    { at: "11:00", what: "Topic", about: "This term it's bridges. There will be string." },
    { at: "12:15", what: "Lunch and running", about: "Mostly running." },
    { at: "1:15", what: "Making", about: "Clay, wood or cloth, and real tools with a real adult." },
    { at: "3:15", what: "Home", about: "Reading book in the bag. That's all the homework." },
  ],
  [
    { at: "8:40", what: "Open the school", about: "Year 6 put out the chairs, feed the hedgehog and ring the bell." },
    { at: "9:00", what: "Maths", about: "Fractions that turn into cake, then into fractions again." },
    { at: "10:30", what: "Writing", about: "The school paper comes out on Fridays. Someone has to be the editor." },
    { at: "12:15", what: "Lunch", about: "Eat with your Reception partner, then the field." },
    { at: "1:15", what: "Science", about: "Ask it, test it, write down what really happened." },
    { at: "2:30", what: "Your project", about: "One idea, ten weeks, shown to the whole street in July." },
    { at: "3:20", what: "Home", about: "Walk back with a friend, once your family says so." },
  ],
];

export function Day() {
  const [age] = useAge();
  return (
    <section>
      <div className="tallow-w tallow-pg">
        <h1>
          A day at <span className="tallow-yr">{ages[age].years}</span>
        </h1>
        <p className="tallow-lead">What happens between the gate in the morning and the gate in the afternoon.</p>
        <AnotherAge />
        <ol className="tallow-line">
          {days[age].map((d, n) => (
            <li key={d.at}>
              <time>{d.at}</time>
              <Bit n={n + age} />
              <div>
                <h3>{d.what}</h3>
                <p>{d.about}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
