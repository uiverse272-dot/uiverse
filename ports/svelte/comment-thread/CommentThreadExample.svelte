<script lang="ts">
  import { type Comment } from "./comment-thread";
  import CommentThread from "./CommentThread.svelte";
  import "./comment-thread.css";

  /* invented people and comments */
  const now = new Date("2027-03-09T12:00:00Z");
  const minutes = (n: number) => new Date(+now - n * 60000);
  const sample: Comment[] = [
    {
      id: "1",
      by: "Hana",
      at: minutes(180),
      likes: 31,
      text: "Swapped the honey for date syrup and it came out **better**. Darker crust, and it kept for four days.",
      replies: [
        {
          id: "2",
          by: "Teo",
          at: minutes(150),
          likes: 12,
          note: "wrote the recipe",
          text: "Love that. Drop the oven to `190°C` if you do, the sugar catches faster.",
          replies: [{ id: "3", by: "Hana", at: minutes(95), likes: 4, text: "@Teo that explains the corners." }],
        },
      ],
    },
    {
      id: "4",
      by: "Marguerite",
      at: minutes(42),
      likes: 18,
      text: "Does this work in a loaf tin? I don't own anything round.",
      replies: [{ id: "5", by: "Sami", at: minutes(30), likes: 9, text: "Yes. Give it ten more minutes and cover the top halfway through." }],
    },
    { id: "6", by: "Sami", at: minutes(6), likes: 2, text: "First thing I've baked that my dad asked for twice." },
  ];

  let comments = $state.raw(sample);
  let next = 6;
  const change = (list: Comment[], id: string, to: (c: Comment) => Partial<Comment>): Comment[] =>
    list.map((c) => ({ ...c, ...(c.id === id ? to(c) : { replies: change(c.replies ?? [], id, to) }) }));
  /* stands in for your server; a comment with the word "offline" fails, to show what happens */
  async function server(id: string, to: (c: Comment) => Partial<Comment>, text = "") {
    await new Promise((r) => setTimeout(r, 500));
    if (text.includes("offline")) throw new Error("You are offline. Nothing was lost.");
    comments = change(comments, id, to);
  }
</script>

<div style="padding: 22px 16px 28px; border-radius: 16px; background: #eaf3f6; font-family: 'Iowan Old Style', Palatino, Georgia, serif">
  <div style="max-width: 640px; margin: 0 auto">
    <CommentThread
      {comments}
      people={["Hana", "Teo", "Marguerite", "Sami"]}
      {now}
      onSend={async (text, parentId) => {
        const comment: Comment = { id: String(++next), by: "You", mine: true, at: now, likes: 0, text };
        await server(parentId ?? "", (c) => ({ replies: [...(c.replies ?? []), comment] }), text);
        if (!parentId) comments = [comment, ...comments];
      }}
      onLike={(id, liked) => server(id, (c) => ({ liked, likes: c.likes + (liked ? 1 : -1) }))}
      onEdit={(id, text) => server(id, () => ({ text, edited: true }), text)}
      onDelete={(id) => server(id, () => ({ deleted: true }))}
      onRestore={(id) => server(id, () => ({ deleted: false }))}
    />
  </div>
</div>
