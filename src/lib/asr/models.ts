/**
 * 转录模型选择。
 *
 * 实测结论（见 docs/技术方案.md 第 2 节）：
 * - Chromium / Edge：large-v3-turbo q4f16，RTF 0.315，WER 5.94%
 * - Safari：large-v3-turbo 的 q4 和 q4f16 都加载失败，只能用 whisper-small q4
 *   （Safari 不支持 fp16 量化，所以凡是 q4f16 都不能用）
 */
export interface AsrModel {
  id: string;
  dtype: 'q4' | 'q4f16';
}

const LARGE: AsrModel = {
  id: 'onnx-community/whisper-large-v3-turbo_timestamped',
  dtype: 'q4f16',
};

const SMALL: AsrModel = {
  id: 'onnx-community/whisper-small_timestamped',
  dtype: 'q4',
};

function isSafari(): boolean {
  const ua = navigator.userAgent;
  // Chrome / Edge / Opera 的 UA 里也带 Safari，必须先排掉
  return /Safari/.test(ua) && !/Chrome|Chromium|Edg\/|OPR\//.test(ua);
}

export function pickAsrModel(): AsrModel {
  return isSafari() ? SMALL : LARGE;
}
