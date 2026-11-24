<script setup>
import { ref } from "vue";
import { useData, withBase } from "vitepress";

const { page } = useData();
const openGroups = ref(new Set(["Introduction", "Projects"]));
const openBranches = ref(new Set(["Typace", "Ace ID SDK"]));
const groups = [
  { label: "Introduction", items: [
    { label: "About The Ace Base", link: "/about" },
    { label: "Projects Overview", link: "/projects" }
  ] },
  { label: "Projects", items: [
    { label: "Typace", link: "/projects/typace", children: [
      { label: "Overview", link: "/projects/typace" },
      { label: "API", link: "/projects/typace-api" }
    ] },
    { label: "Ace ID SDK", link: "/projects/ace-id-sdk", children: [
      { label: "Overview", link: "/projects/ace-id-sdk" },
      { label: "React", link: "/projects/ace-id-sdk-react" },
      { label: "Server / SSR", link: "/projects/ace-id-sdk-server" },
      { label: "Android", link: "/projects/ace-id-sdk-android" },
      { label: "Errors", link: "/projects/ace-id-sdk-errors" },
      { label: "Migration", link: "/projects/ace-id-sdk-migration" },
      { label: "Changelog", link: "/projects/ace-id-sdk-changelog" },
      { label: "Examples", link: "/projects/ace-id-sdk-examples" }
    ] },
    { label: "Ace ID CLI", link: "/projects/aid-cli" }
  ] }
];
const currentPath = () => page.value.relativePath
  ? `/${page.value.relativePath.replace(/\.md$/, "")}`
  : "/";
const isActive = (link) => currentPath().replace(/\/$/, "") === link.replace(/\/$/, "");
const hasActiveChild = (item) => item.children?.some((child) => isActive(child.link));
const toggle = (setRef, label) => {
  const next = new Set(setRef.value);
  next.has(label) ? next.delete(label) : next.add(label);
  setRef.value = next;
};
</script>

<template>
  <nav class="branched-menu" aria-label="Documentation navigation">
    <div v-for="group in groups" :key="group.label" class="branched-menu__group">
      <button class="branched-menu__branch" type="button" :aria-expanded="openGroups.has(group.label)" @click="toggle(openGroups, group.label)">
        <span class="branched-menu__branch-mark" aria-hidden="true"></span>
        <span>{{ group.label }}</span>
        <svg class="branched-menu__chevron" :class="{ 'is-open': openGroups.has(group.label) }" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
      </button>
      <div v-if="openGroups.has(group.label)" class="branched-menu__children">
        <div v-for="item in group.items" :key="item.link" class="branched-menu__item-wrap">
          <div class="branched-menu__item-row">
            <a class="branched-menu__item" :class="{ 'is-active': isActive(item.link) || hasActiveChild(item) }" :href="withBase(item.link)" :aria-current="isActive(item.link) ? 'page' : undefined">
              <span class="branched-menu__node" aria-hidden="true"></span><span>{{ item.label }}</span>
            </a>
            <button v-if="item.children" class="branched-menu__branch-toggle" type="button" :aria-label="`${openBranches.has(item.label) ? 'Collapse' : 'Expand'} ${item.label}`" :aria-expanded="openBranches.has(item.label)" @click="toggle(openBranches, item.label)">
              <svg class="branched-menu__chevron" :class="{ 'is-open': openBranches.has(item.label) }" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
            </button>
          </div>
          <div v-if="item.children && openBranches.has(item.label)" class="branched-menu__nested">
            <a v-for="child in item.children" :key="child.link" class="branched-menu__item branched-menu__item--nested" :class="{ 'is-active': isActive(child.link) }" :href="withBase(child.link)" :aria-current="isActive(child.link) ? 'page' : undefined">
              <span class="branched-menu__node" aria-hidden="true"></span><span>{{ child.label }}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
