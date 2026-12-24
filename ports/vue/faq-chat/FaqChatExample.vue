<script setup lang="ts">
import Dog from "./Dog.vue";
import FaqChat from "./FaqChat.vue";
import "./faq-chat.css";
</script>

<template>
  <FaqChat
    title="Ask Biscuit"
    intro="The questions owners bring to our clinic most, answered by the vets Biscuit works for."
    hello="Hello! What would you like to know?"
    :items="[
      {
        question: 'How often should we visit?',
        answer: 'Once a year for a check-up and vaccinations. From eight years old, twice, because small problems move faster then.',
      },
      {
        question: 'My dog ate chocolate',
        answer: 'Call us now, whatever the time. Tell us how much, what kind, and how heavy your dog is. Don\'t try to make them sick at home.',
      },
      {
        question: 'Do you see cats?',
        answer: 'Yes, and rabbits. Cats have their own waiting room, on the quiet side, with no dogs in sight. Not even me.',
      },
      {
        question: 'What does a visit cost?',
        answer: 'A check-up is a fixed price, on our prices page. Anything more, we write down and agree with you first.',
      },
    ]"
    ><template #picture><Dog /></template
  ></FaqChat>
</template>
