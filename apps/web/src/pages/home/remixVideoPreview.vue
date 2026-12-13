<template>
  <video v-if="mediaSrc && !preparing && !previewError" :src="mediaSrc" :poster="poster" :controls="controls" :muted="muted" :loop="loop" playsinline preload="metadata" :aria-label="label" @loadeddata="handleLoaded" @error="handleError" />
  <span v-else class="remixVideoStatus">{{ previewError || (preparing ? "正在生成兼容预览…" : "") }}</span>
</template>

<script setup lang="ts">
import { useMediaPreview } from "@toonflow/node-shared/mediaPreview";

const props = defineProps<{ src?: string; poster?: string; controls?: boolean; muted?: boolean; loop?: boolean; label?: string }>();
const { src: mediaSrc, preparing, error: previewError, handleError, handleLoaded } = useMediaPreview(() => props.src, "video");
</script>

<style scoped>
.remixVideoStatus {
  display: grid;
  place-items: center;
  padding: 16px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  text-align: center;
}
</style>
