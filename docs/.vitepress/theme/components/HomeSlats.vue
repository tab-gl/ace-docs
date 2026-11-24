<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import MicroSlats from "./MicroSlats.vue";

const { isDark } = useData();

const slatColor = computed(() => (isDark.value ? "#e66f20" : "#d96b27"));
const glintColor = computed(() => (isDark.value ? "#ffd8b8" : "#8a3400"));
</script>

<template>
  <div class="home-micro-slats" aria-hidden="true">
    <ClientOnly>
      <MicroSlats
        preset="swell"
        :color="slatColor"
        :glint-color="glintColor"
        background-color="transparent"
        :slat-width="10"
        :slat-height="25"
        :gap="3"
        :roundness="0.75"
        :interactive="true"
        :cursor-strength="0.9"
        :cursor-size="48"
        :swirl="0.2"
        :trail="1.3"
        :lean="0.18"
        :fog="0.65"
        :intro="true"
        :intro-duration="1.4"
      />
    </ClientOnly>
  </div>
</template>
