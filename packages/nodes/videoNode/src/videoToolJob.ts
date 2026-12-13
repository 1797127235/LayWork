export function videoFrameRate(stream?: { avg_frame_rate?: string; r_frame_rate?: string }) {
  for (const value of [stream?.avg_frame_rate, stream?.r_frame_rate]) {
    if (!value || !/^\d+(?:\/\d+|\.\d+)?$/.test(value)) continue;
    const [frames, seconds = 1] = value.split("/").map(Number);
    if (frames !== undefined && Number.isFinite(frames) && frames > 0 && Number.isSafeInteger(seconds) && seconds > 0) {
      return { expression: value, fps: frames / seconds };
    }
  }
}

/** 等比缩放到目标画布并居中补边，宽度与高度保持偶数。 */
export function fitSize(width: number, height: number) {
  return `scale=${width}:${height}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1`;
}

/** 每级 atempo 保持在 0.5–2，兼容旧版 FFmpeg 并避免高速播放时跳过采样。 */
export function tempo(speed: number) {
  if (speed < 0.5 || speed > 2) return `atempo=${Math.sqrt(speed)},atempo=${Math.sqrt(speed)}`;
  return `atempo=${speed}`;
}
