/** Who it happens to and what happened, as they'd finish "I'm … and …", then where they stand. */
export const cases = [
  {
    who: "renting",
    what: "my deposit hasn't come back",
    name: "A deposit that never came back",
    stand:
      "You can ask for it in writing, and they have to say what they kept and why. If they can't show it, you usually get it back, sometimes with more on top.",
    time: "3 to 6 weeks",
    price: 180,
  },
  {
    who: "renting",
    what: "I've been told to leave",
    name: "Being told to leave your home",
    stand:
      "A letter alone doesn't mean you have to go. There's a proper order of steps, and landlords often miss one. Don't pack yet. Send us the letter.",
    time: "2 days to check it",
    price: 120,
  },
  {
    who: "working for somebody",
    what: "they want me gone",
    name: "Losing a job",
    stand:
      "Before you sign anything, let one of us read it. The first offer is rarely the last, and in many places your employer pays for this advice.",
    time: "1 to 3 weeks",
    price: 350,
  },
  {
    who: "working for somebody",
    what: "I haven't been paid",
    name: "Wages that didn't arrive",
    stand:
      "Start with one clear letter that names the sum and a date. Most people are paid at this point. If not, the claim is short and you can do it with us beside you.",
    time: "2 to 8 weeks",
    price: 220,
  },
  {
    who: "running a small business",
    what: "a customer won't pay",
    name: "A customer who won't pay",
    stand:
      "Three letters, each a bit less friendly. About two in three stop there. We only talk about court when the sum is worth the trouble.",
    time: "4 to 10 weeks",
    price: 260,
  },
  {
    who: "running a small business",
    what: "I need a contract",
    name: "A contract people will read",
    stand:
      "Two pages: what you'll do, what they'll pay, and what happens if either of you doesn't. It works better because both sides understand it.",
    time: "1 week",
    price: 480,
  },
  {
    who: "sorting out a family matter",
    what: "we're separating",
    name: "Separating",
    stand: "First, what's urgent: where everyone sleeps and who pays for what this month. The rest can wait until you've both slept.",
    time: "4 to 9 months",
    price: 1450,
  },
  {
    who: "sorting out a family matter",
    what: "nobody has a will",
    name: "Writing a will",
    stand:
      "One meeting, one draft, one signing with two witnesses. Bring a list of who you love and what you own. It's shorter than you think.",
    time: "2 weeks",
    price: 240,
  },
];
export const whos = [...new Set(cases.map((c) => c.who))];
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
