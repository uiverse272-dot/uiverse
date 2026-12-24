<script lang="ts">
  import { type Topic } from "./faq-accordion";
  import Faq from "./Faq.svelte";
  import "./faq-accordion.css";

  /* sample data: an invented clinic. Prices, times and names are made up */
  const topics: Topic[] = [
    {
      id: "visits",
      name: "Appointments",
      icon: "M3.500 7.500a2.500 2.500 0 0 1 2.500-2.500h12a2.500 2.500 0 0 1 2.500 2.500v10a2.500 2.500 0 0 1-2.500 2.500H6a2.500 2.500 0 0 1-2.500-2.500zM3.500 10h17M8 3v4M16 3v4",
      note: "Reviewed by a nurse, 14 October 2026",
      items: [
        {
          id: "book-video-visit",
          question: "How do I book a video visit?",
          answer: [
            "Open the app and choose [Book a visit], pick the reason you need care, then a time that suits you. Most visits are available within two hours, from 7am to 11pm every day.",
            "You'll get a confirmation by email and a text 15 minutes before the visit, with a link straight to the waiting room.",
          ],
        },
        {
          id: "video-visit-setup",
          question: "What do I need for a video visit?",
          answer: [
            "A phone, tablet or computer with a camera. [Test my setup] on the visit page checks your camera, microphone and connection in about 20 seconds.",
          ],
        },
        {
          id: "reschedule-cancel",
          question: "Can I reschedule or cancel?",
          answer: ["Yes, free of charge up to two hours before the visit, from [Visits › Upcoming]. Later than that there's a $25 fee."],
        },
        {
          id: "family-join",
          question: "Can a family member join my visit?",
          answer: ["You can invite up to two people from the waiting room by sending them a link."],
        },
      ],
    },
    {
      id: "billing",
      name: "Billing & insurance",
      icon: "M3 8a2.500 2.500 0 0 1 2.500-2.500h13A2.500 2.500 0 0 1 21 8v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16zM3 10h18M7 15h4",
      note: "Reviewed by our billing lead, 2 October 2026",
      items: [
        {
          id: "insurance-accepted",
          question: "Which insurance plans do you accept?",
          answer: ["Most major plans. Add your member ID under [Account › Insurance] and we'll confirm your copay before you book."],
        },
        {
          id: "charged-after-visit",
          question: "Why was I charged after my visit?",
          answer: [
            "Your plan sometimes settles the claim later. If it pays less than estimated, we charge the difference within 30 days.",
            "If a charge looks wrong, choose [Ask for a review] next to it.",
          ],
        },
      ],
    },
    {
      id: "prescriptions",
      name: "Prescriptions",
      icon: "m5.300 13.300 8-8a3.800 3.800 0 0 1 5.400 5.400l-8 8a3.800 3.800 0 0 1-5.400-5.400ZM9.300 9.300l5.400 5.400",
      note: "Reviewed by a pharmacist, 21 October 2026",
      items: [
        {
          id: "request-refill",
          question: "How do I request a refill?",
          answer: ["Go to [Medications], choose the prescription and select [Request refill]. A clinician reviews it within one business day."],
        },
        {
          id: "change-pharmacy",
          question: "Can I change my pharmacy?",
          answer: ["Yes, under [Account › Pharmacy]. Prescriptions already sent stay at the old pharmacy."],
        },
        {
          id: "mail-order",
          question: "Can my medication be delivered?",
          answer: ["Yes, for medicines you take regularly. We'll send a 90-day supply, free, in two to four business days."],
        },
      ],
    },
  ];
</script>

<div style="max-width: 1000px; padding: 24px; border-radius: 16px; background: #f6f5f1">
  <Faq
    title="Help with your care"
    intro="The questions patients ask us most, checked by our clinicians."
    placeholder="Try “refill” or “copay”"
    {topics}
    onVote={(id, helpful, reason) => console.info(id, helpful, reason)}
    contact={{ note: "Can't find what you need? A nurse usually replies in about two minutes.", label: "Ask the care team", href: "#care-team" }}
  />
</div>
