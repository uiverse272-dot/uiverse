<script setup lang="ts">
import { shallowRef } from "vue";
import { useEffect } from "./effect";
import Bone from "./Bone.vue";
import Skeleton from "./Skeleton.vue";
import "./skeleton-to-content.css";

type Post = { author: string; initials: string; when: string; title: string; text: string; tags: string[] };
/* sample post, invented */
const POST: Post = {
  author: "Noura Alsaud",
  initials: "NA",
  when: "2 hours ago",
  title: "Golden hour at the edge of the escarpment",
  text: "An hour from the city, the cliffs drop 300 metres to the plain. Go an hour before sunset and bring water.",
  tags: ["Travel", "Desert", "Hiking"],
};

const post = shallowRef<Post | null>(null);
/* stands in for your request */
useEffect(() => {
  if (post.value) return;
  const t = setTimeout(() => (post.value = POST), 1800);
  return () => clearTimeout(t);
}, [post]);
</script>

<template>
  <div
    style="
      display: grid;
      justify-items: center;
      gap: 18px;
      padding: 28px 16px;
      border-radius: 20px;
      background: #f5f5f4;
      color: #1c1917;
      font:
        14px/1.45 ui-sans-serif,
        system-ui,
        -apple-system,
        &quot;Segoe UI&quot;,
        sans-serif;
    "
  >
    <div style="width: 100%; max-width: 340px">
      <Skeleton :loading="!post" label="Post"
        ><article style="overflow: hidden; border: 1px solid #e7e5e4; border-radius: 18px; background: #fff; box-shadow: 0 20px 40px -28px #0000004d">
          <Bone as="div" style="height: 170px; border-radius: 0"
            ><div
              style="
                height: 100%;
                background:
                  radial-gradient(circle at 50% 55%, #fff7ed 10px, #fdc78e 60px, #fff7ed8c 61px, #fff7ed00 110px),
                  radial-gradient(60% 80% at 30% 20%, #fde68a, #fde68a00 60%), linear-gradient(135deg, #f97316, #be123c);
              "
            ></div
          ></Bone>
          <div style="display: grid; gap: 10px; padding: 16px 18px 18px">
            <div style="display: flex; align-items: center; gap: 10px">
              <Bone :delay="50" style="flex: none; width: 34px; height: 34px; border-radius: 50%"
                ><span
                  aria-hidden="true"
                  style="
                    display: grid;
                    place-items: center;
                    height: 100%;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #7c5ce0, #5457d6);
                    color: #fff;
                    font-size: 13px;
                    font-weight: 700;
                  "
                  >{{ post?.initials }}</span
                ></Bone
              >
              <div style="flex: 1; min-width: 0">
                <div style="font-weight: 650">
                  <Bone :lines="1" width="120px" :delay="100">{{ post?.author }}</Bone>
                </div>
                <div style="color: #6b655f; font-size: 12px">
                  <Bone :lines="1" width="70px" :delay="120">{{ post?.when }}</Bone>
                </div>
              </div>
            </div>
            <h3 style="margin: 0; font-size: 17px; font-weight: 700; line-height: 1.45; letter-spacing: -0.01em">
              <Bone :lines="2" clamp :delay="180">{{ post?.title }}</Bone>
            </h3>
            <p style="margin: 0; color: #57534e">
              <Bone :lines="3" clamp :delay="240">{{ post?.text }}</Bone>
            </p>
            <Bone as="div" width="180px" :delay="300" style="height: 24px"
              ><div style="display: flex; gap: 6px">
                <span
                  v-for="t in post?.tags"
                  :key="t"
                  style="padding: 3px 9px; border-radius: 99px; background: #f5f5f4; color: #57534e; font-size: 12px; line-height: 18px"
                  >{{ t }}</span
                >
              </div></Bone
            >
          </div>
        </article></Skeleton
      >
    </div>
    <button
      type="button"
      @click="post = null"
      style="
        height: 44px;
        padding: 0 18px;
        border: 1px solid #d6d3d1;
        border-radius: 10px;
        background: #fff;
        color: inherit;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      "
    >
      Reload
    </button>
  </div>
</template>
