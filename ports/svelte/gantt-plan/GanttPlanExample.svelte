<script lang="ts">
  import { type Task } from "./gantt-plan";
  import GanttPlan from "./GanttPlan.svelte";
  import "./gantt-plan.css";

  /* a made-up project */
  const sample: Task[] = [
    { id: "strip", name: "Strip the floor", who: "Dara", start: "2027-03-01", end: "2027-03-05", done: 1, color: "#4d6b57" },
    { id: "wire", name: "Rewire", who: "Milo", start: "2027-03-06", end: "2027-03-11", done: 0.7, color: "#4d6b57", after: ["strip"] },
    { id: "draw", name: "Draw the shelves", who: "Inès", start: "2027-03-03", end: "2027-03-08", done: 1 },
    { id: "build", name: "Build the shelves", who: "Inès", start: "2027-03-09", end: "2027-03-18", done: 0.15, after: ["draw"] },
    { id: "paint", name: "Plaster and paint", who: "Dara", start: "2027-03-12", end: "2027-03-17", color: "#4d6b57", after: ["wire"] },
    { id: "fit", name: "Fit the shelves", who: "Milo", start: "2027-03-19", end: "2027-03-23", after: ["build", "paint"] },
    { id: "sort", name: "Sort 4,000 books", who: "Everyone", start: "2027-03-15", end: "2027-03-22", color: "#8a5a2b" },
    { id: "fill", name: "Fill the shelves", who: "Everyone", start: "2027-03-24", end: "2027-03-28", color: "#8a5a2b", after: ["fit", "sort"] },
    { id: "open", name: "Doors open", start: "2027-03-29", after: ["fill"] },
  ];

  let tasks = $state.raw(sample);
</script>

<div style="font-family: 'Gill Sans', 'Trebuchet MS', system-ui, sans-serif">
  <GanttPlan
    title="Opening the reading room"
    {tasks}
    onChange={(next) => (tasks = next)}
    today="2027-03-10"
    due="2027-03-29"
    labels={{ finish: "Opens" }}
  />
</div>
