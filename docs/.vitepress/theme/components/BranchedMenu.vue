<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from "vue";
import { useData, withBase } from "vitepress";

export interface BranchedMenuChild {
  value: string;
  label: string;
  link?: string;
}

export interface BranchedMenuItem {
  label: string;
  value?: string;
  link?: string;
  children?: BranchedMenuChild[];
}

interface SidebarEntry {
  text?: string;
  link?: string;
  items?: SidebarEntry[];
}

export interface BranchedMenuProps {
  items?: BranchedMenuItem[];
  defaultOpen?: number | number[];
  defaultActive?: string;
  color?: string;
  accentColor?: string;
  lineColor?: string;
  width?: number;
  rowHeight?: number;
  indent?: number;
  trunk?: number;
  radius?: number;
  lineWidth?: number;
  fontSize?: number;
  drawDuration?: number;
  foldDuration?: number;
  className?: string;
}

const props = withDefaults(defineProps<BranchedMenuProps>(), {
  items: undefined,
  defaultOpen: undefined,
  defaultActive: "",
  color: "var(--ace-ink, var(--vp-c-text-1))",
  accentColor: "var(--ace-orange, var(--vp-c-brand-1))",
  lineColor: "var(--ace-line, var(--vp-c-divider))",
  width: 240,
  rowHeight: 34,
  indent: 38,
  trunk: 14,
  radius: 10,
  lineWidth: 1.5,
  fontSize: 14,
  drawDuration: 400,
  foldDuration: 300,
  className: ""
});

const emit = defineEmits<{
  select: [value: string, item: BranchedMenuChild | BranchedMenuItem];
  toggle: [index: number, open: boolean];
}>();

const PAD = 6;
const MARK = 16;

const { page, theme } = useData();

const normalizePath = (value: string) => {
  if (!value) return "/";
  const cleaned = value.replace(/(^|\/)index(\.md|\.html)?$/, "$1").replace(/\.(md|html)$/, "");
  const prefixed = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  return prefixed.length > 1 ? prefixed.replace(/\/+$/, "") : "/";
};

const currentRoutePath = computed(() =>
  page.value.relativePath ? normalizePath(`/${page.value.relativePath}`) : "/"
);

const sidebarToMenuItems = (entries: SidebarEntry[]): BranchedMenuItem[] =>
  entries
    .filter((entry) => entry && entry.text)
    .map((entry) => {
      if (entry.items && entry.items.length > 0) {
        return {
          label: entry.text!,
          value: entry.link ? normalizePath(entry.link) : entry.text!,
          children: entry.items
            .filter((child) => child && child.text && child.link)
            .map((child) => ({
              label: child.text!,
              value: normalizePath(child.link!),
              link: child.link!
            }))
        };
      }
      const value = entry.link ? normalizePath(entry.link) : entry.text!;
      return {
        label: entry.text!,
        value,
        link: entry.link
      };
    });

const menuItems = computed<BranchedMenuItem[]>(() => {
  if (props.items && props.items.length > 0) return props.items;
  const raw = theme.value.sidebar;
  if (Array.isArray(raw)) return sidebarToMenuItems(raw as SidebarEntry[]);
  return [];
});

const toSet = (value: number | number[] | undefined) => {
  if (value === undefined) return new Set<number>();
  if (Array.isArray(value)) return new Set(value);
  return value >= 0 ? new Set([value]) : new Set<number>();
};

const isControlledByRoute = computed(() => !props.items);

const findActiveSection = (items: BranchedMenuItem[], activeValue: string) =>
  items.findIndex((item) => {
    if (item.children) {
      return item.children.some((kid) => kid.value === activeValue);
    }
    return (item.value ?? item.label) === activeValue;
  });

const initialActive = () => {
  if (props.defaultActive) return props.defaultActive;
  if (isControlledByRoute.value) return currentRoutePath.value;
  const openSet = toSet(props.defaultOpen ?? 0);
  const first = menuItems.value.find((it, i) => it.children && openSet.has(i));
  return first?.children?.[0]?.value ?? "";
};

const active = ref<string>(initialActive());

const initialOpen = () => {
  if (props.defaultOpen !== undefined) return toSet(props.defaultOpen);
  const set = new Set<number>();
  const activeIdx = findActiveSection(menuItems.value, active.value);
  if (activeIdx >= 0 && menuItems.value[activeIdx]?.children) {
    set.add(activeIdx);
  } else {
    const firstBranch = menuItems.value.findIndex((it) => Boolean(it.children?.length));
    if (firstBranch >= 0) set.add(firstBranch);
  }
  return set;
};

const open = ref<Set<number>>(initialOpen());

const navRef = ref<HTMLElement | null>(null);
const markerRef = ref<HTMLSpanElement | null>(null);
const headRefs = new Map<number, HTMLElement>();

const setHeadRef = (index: number, el: unknown) => {
  if (el instanceof HTMLElement) headRefs.set(index, el);
  else headRefs.delete(index);
};

const activeSection = computed(() => findActiveSection(menuItems.value, active.value));

const markerShown = computed(() => {
  const idx = activeSection.value;
  if (idx < 0) return false;
  const item = menuItems.value[idx];
  if (!item) return false;
  return item.children ? open.value.has(idx) : true;
});

const placeMarker = (glide: boolean) => {
  const marker = markerRef.value;
  const el = headRefs.get(activeSection.value);
  if (!marker) return;
  const on = Boolean(markerShown.value && el);
  if (!glide) marker.style.transition = "none";
  if (on && el) {
    marker.style.top = `${el.offsetTop + (el.offsetHeight - MARK) / 2}px`;
  }
  if (on) marker.setAttribute("data-on", "");
  else marker.removeAttribute("data-on");
  if (!glide) {
    void marker.offsetHeight;
    marker.style.transition = "";
  }
};

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  placeMarker(false);
  if (typeof ResizeObserver !== "undefined" && navRef.value) {
    let first = true;
    resizeObserver = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      placeMarker(false);
    });
    resizeObserver.observe(navRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});

watch(currentRoutePath, (nextPath) => {
  if (!isControlledByRoute.value) return;
  active.value = nextPath;
  const idx = findActiveSection(menuItems.value, nextPath);
  if (idx >= 0 && menuItems.value[idx]?.children && !open.value.has(idx)) {
    const next = new Set(open.value);
    next.add(idx);
    open.value = next;
  }
});

watch([activeSection, markerShown, menuItems, () => props.fontSize, () => props.rowHeight], async () => {
  await nextTick();
  placeMarker(true);
});

watch(open, async () => {
  await nextTick();
  placeMarker(false);
});

const select = (value: string, item: BranchedMenuChild | BranchedMenuItem) => {
  active.value = value;
  emit("select", value, item);
};

const toggle = (index: number) => {
  const next = new Set(open.value);
  const isOpen = !next.has(index);
  if (isOpen) next.add(index);
  else next.delete(index);
  open.value = next;
  emit("toggle", index, isOpen);
};

const r = computed(() => Math.min(props.radius, props.rowHeight / 2 - 2));
const endX = computed(() => props.indent - 8);
const rowY = (k: number) => PAD + k * props.rowHeight + props.rowHeight / 2;
const trunkPath = (count: number) => `M ${props.trunk} 0 V ${rowY(count - 1) - r.value}`;
const branchPath = (k: number) =>
  `M ${props.trunk} ${rowY(k) - r.value} A ${r.value} ${r.value} 0 0 0 ${props.trunk + r.value} ${rowY(k)} H ${endX.value}`;
const reachPath = (k: number) =>
  `M ${props.trunk} 0 V ${rowY(k) - r.value} A ${r.value} ${r.value} 0 0 0 ${props.trunk + r.value} ${rowY(k)} H ${endX.value}`;
const reachLength = (k: number) =>
  rowY(k) - r.value + (Math.PI * r.value) / 2 + (endX.value - props.trunk - r.value);

const navStyle = computed<CSSProperties>(() => ({
  "--bm-w": `${props.width}px`,
  "--bm-ink": props.color,
  "--bm-accent": props.accentColor,
  "--bm-line": props.lineColor,
  "--bm-font": `${props.fontSize}px`,
  "--bm-row": `${props.rowHeight}px`,
  "--bm-indent": `${props.indent}px`,
  "--bm-line-w": String(props.lineWidth),
  "--bm-draw": `${props.drawDuration}ms`,
  "--bm-fold": `${props.foldDuration}ms`
}));
</script>

<template>
  <nav
    ref="navRef"
    :class="['branched-menu', className]"
    :style="navStyle"
    aria-label="Documentation navigation"
  >
    <span ref="markerRef" class="branched-menu__marker" aria-hidden="true" />
    <div
      v-for="(item, i) in menuItems"
      :key="item.value ?? item.label"
      class="branched-menu__section"
      :data-open="item.children && open.has(i) ? '' : undefined"
    >
      <button
        v-if="item.children"
        :ref="(el) => setHeadRef(i, el)"
        type="button"
        class="branched-menu__head"
        :aria-expanded="open.has(i)"
        :data-active="activeSection === i ? '' : undefined"
        @click="toggle(i)"
      >
        <span>{{ item.label }}</span>
        <svg
          class="branched-menu__chevron"
          :class="{ 'is-open': open.has(i) }"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>

      <a
        v-else-if="item.link"
        :ref="(el) => setHeadRef(i, el)"
        class="branched-menu__head branched-menu__head--link"
        :href="withBase(item.link)"
        :aria-current="(item.value ?? item.label) === active ? 'page' : undefined"
        :data-active="(item.value ?? item.label) === active ? '' : undefined"
        @click="select(item.value ?? item.label, item)"
      >
        {{ item.label }}
      </a>

      <button
        v-else
        :ref="(el) => setHeadRef(i, el)"
        type="button"
        class="branched-menu__head"
        :aria-current="(item.value ?? item.label) === active ? 'true' : undefined"
        :data-active="(item.value ?? item.label) === active ? '' : undefined"
        @click="select(item.value ?? item.label, item)"
      >
        {{ item.label }}
      </button>

      <div v-if="item.children" class="branched-menu__body">
        <div class="branched-menu__fold">
          <div class="branched-menu__tree" :style="{ height: `${PAD * 2 + item.children.length * rowHeight}px` }">
            <svg
              class="branched-menu__lines"
              :width="indent"
              :height="PAD * 2 + item.children.length * rowHeight"
              aria-hidden="true"
            >
              <path class="branched-menu__base" :d="trunkPath(item.children.length)" />
              <path
                v-for="(kid, k) in item.children"
                :key="`base-${kid.value}`"
                class="branched-menu__base"
                :d="branchPath(k)"
              />
              <path
                v-for="(kid, k) in item.children"
                :key="`reach-${kid.value}`"
                class="branched-menu__reach"
                :d="reachPath(k)"
                :style="{
                  strokeDasharray: `${reachLength(k)}`,
                  strokeDashoffset: `${kid.value === active ? 0 : reachLength(k)}`
                }"
              />
            </svg>

            <template v-for="kid in item.children" :key="kid.value">
              <a
                v-if="kid.link"
                class="branched-menu__item"
                :href="withBase(kid.link)"
                :aria-current="kid.value === active ? 'page' : undefined"
                :data-active="kid.value === active ? '' : undefined"
                :tabindex="open.has(i) ? 0 : -1"
                @click="select(kid.value, kid)"
              >
                <span class="branched-menu__label">{{ kid.label }}</span>
              </a>
              <button
                v-else
                type="button"
                class="branched-menu__item"
                :aria-current="kid.value === active ? 'true' : undefined"
                :data-active="kid.value === active ? '' : undefined"
                :tabindex="open.has(i) ? 0 : -1"
                @click="select(kid.value, kid)"
              >
                <span class="branched-menu__label">{{ kid.label }}</span>
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>
