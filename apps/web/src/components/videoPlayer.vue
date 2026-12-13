<template>
  <div class="videoStage">
    <div ref="container" class="videoPlayer" role="region" tabindex="0" :aria-label="label" :aria-busy="preparing" @keydown.self="handleKeydown" @focusin="player && (player.controls.show = true)" />
    <p v-if="preparing" class="previewStatus" role="status">正在生成兼容预览…</p>
    <p v-else-if="previewError" class="previewStatus previewError" role="alert">{{ previewError }}</p>
  </div>
</template>

<script setup lang="ts">
import Artplayer from "artplayer";
import { onBeforeUnmount, ref, watch } from "vue";
import { useMediaPreview } from "@toonflow/node-shared/mediaPreview";

const props = withDefaults(defineProps<{
  src: string;
  label?: string;
  poster?: string;
  autoplay?: boolean;
  muted?: boolean;
  active?: boolean;
  loop?: boolean;
}>(), { label: "视频播放器", poster: "", autoplay: false, muted: false, active: true, loop: false });
const emit = defineEmits<{ error: [error: unknown] }>();
const container = ref<HTMLDivElement>();
const { src: playbackSrc, preparing, error: previewError, handleError, handleLoaded } = useMediaPreview(() => props.src, "video");
let player: Artplayer | undefined;
type PlaybackState = { source: string; time: number; rate: number; volume: number; muted: boolean; paused: boolean };
let savedPlayback: PlaybackState | undefined;
// props.src 在换源时已更新，保存进度必须使用播放器创建时的源，兼容预览切换才会命中恢复。
let activeSource = "";

function pause() {
  player?.pause();
}

function handleKeydown(event: KeyboardEvent) {
  if (!player || !props.active || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  switch (event.code) {
    case "Space": void player.toggle(); break;
    case "ArrowLeft": player.backward = 5; break;
    case "ArrowRight": player.forward = 5; break;
    case "ArrowUp": player.volume += 0.1; break;
    case "ArrowDown": player.volume -= 0.1; break;
    default: return;
  }
  event.preventDefault();
  player.controls.show = true;
}

function savePlayback() {
  if (!player) return;
  savedPlayback = {
    source: activeSource,
    time: Number.isFinite(player.currentTime) ? player.currentTime : 0,
    rate: player.playbackRate,
    volume: player.volume,
    muted: player.muted,
    paused: player.video.paused,
  };
}

function destroyPlayer() {
  const current = player;
  player = undefined;
  if (!current) return;
  current.pause();
  // Artplayer 5.4 默认在 destroy 中移除 src 并 load，释放媒体后清空容器。
  current.destroy();
}

watch([container, playbackSrc], ([element, src], _previous, onCleanup) => {
  onCleanup(() => {
    savePlayback();
    destroyPlayer();
  });
  if (!element || !src) {
    savedPlayback = undefined;
    return;
  }
  const restore = savedPlayback?.source === props.src ? savedPlayback : undefined;
  savedPlayback = undefined;
  activeSource = props.src;
  try {
    const current = player = new Artplayer({
      container: element,
      url: src,
      poster: props.poster,
      autoplay: (restore ? !restore.paused : props.autoplay) && props.active,
      muted: restore?.muted ?? props.muted,
      loop: props.loop,
      playsInline: true,
      lang: "zh-cn",
      theme: "var(--el-color-primary)",
      setting: true,
      playbackRate: true,
      fullscreen: true,
      hotkey: false,
      moreVideoAttr: { preload: "metadata" },
    });
    current.video.setAttribute("aria-label", props.label);
    if (restore) {
      current.playbackRate = restore.rate;
      current.volume = restore.volume;
      // 兼容预览切换时继续使用原播放位置；换源时 savedPlayback.source 不匹配，不会恢复。
      const applyTime = () => {
        if (player !== current || !restore || !Number.isFinite(restore.time)) return;
        current.currentTime = Math.min(restore.time, current.duration || restore.time);
      };
      if (current.video.readyState >= 1) applyTime();
      else current.once("video:loadedmetadata", applyTime);
    }
    const pauseInactive = () => {
      if (player === current && !props.active) { current.video.autoplay = false; current.pause(); }
    };
    current.on("ready", pauseInactive);
    current.on("video:play", pauseInactive);
    current.on("video:loadeddata", event => {
      if (player === current && !handleLoaded(event as Event)) current.pause();
    });
    current.on("video:error", error => {
      if (player !== current) return;
      emit("error", error);
      handleError();
    });
  } catch (error) {
    destroyPlayer();
    emit("error", error);
  }
}, { immediate: true, flush: "post" });

watch(() => props.active, active => {
  if (!active && player) { player.video.autoplay = false; pause(); }
}, { flush: "sync" });
watch(() => props.muted, muted => { if (player) player.muted = muted; });
watch(() => props.poster, poster => { if (player) player.poster = poster; });
watch(() => props.loop, loop => { if (player) player.option.loop = loop; });
watch(() => props.label, label => { player?.video.setAttribute("aria-label", label); });
onBeforeUnmount(destroyPlayer);
defineExpose({ pause });
</script>

<style scoped lang="scss">
.videoStage {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  aspect-ratio: 16 / 9;

  .videoPlayer {
    position: relative;
    isolation: isolate;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
  }

  .previewStatus {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0;
    padding: 12px;
    background: rgb(0 0 0 / 55%);
    color: white;
    font-size: 13px;
    text-align: center;
    pointer-events: none;

    &.previewError { color: var(--el-color-danger-light-3); }
  }
}
</style>
