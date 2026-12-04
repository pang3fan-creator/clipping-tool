import type { TranscriptChunk } from '@/lib/asr/transcribe';

export interface SegmentCue {
  /** 绝对时间，相对源视频开头 */
  start: number;
  /** 绝对时间，相对源视频开头 */
  end: number;
  text: string;
}

export interface ClipSegment {
  id: string;
  /** 相对源视频的起点，秒 */
  start: number;
  end: number;
  /** 整段的文字，给摘要和搜索用 */
  text: string;
}

/** 一个候选片的理想长度区间 */
const MIN_SECONDS = 18;
const MAX_SECONDS = 45;
/** 一句话讲完的标点，用来优先在句子边界切断 */
const SENTENCE_END = /[.!?。！？]["')\]]?$/;

/**
 * 把逐句转录拼成候选片段。
 *
 * 第一版只做规则切分，不假装有 LLM 在「理解」内容：按句子边界累加，
 * 到达理想长度就切一段。切完从头取前几段，保证每段都是完整的句子。
 */
export function buildSegments(
  chunks: TranscriptChunk[],
  limit = 5,
): ClipSegment[] {
  const segments: ClipSegment[] = [];
  let current: TranscriptChunk[] = [];

  const flush = () => {
    if (current.length === 0) return;
    const start = current[0].start;
    const end = current[current.length - 1].end;
    if (end - start >= MIN_SECONDS / 2) {
      segments.push({
        id: `clip-${segments.length + 1}`,
        start,
        end,
        text: current.map((c) => c.text).join(' '),
      });
    }
    current = [];
  };

  for (const chunk of chunks) {
    current.push(chunk);
    const duration = current[current.length - 1].end - current[0].start;
    const complete = SENTENCE_END.test(chunk.text);
    if ((duration >= MIN_SECONDS && complete) || duration >= MAX_SECONDS) {
      flush();
    }
  }
  flush();

  return segments.slice(0, limit);
}

/**
 * 从完整转录里按时间范围取字幕，换算成渲染器要的相对时间。
 *
 * 必须用完整转录而不是片段自带的句子：用户把手柄往前拖之后，
 * 新拖进来的那段也要有字幕。
 */
export function cuesForRange(
  chunks: TranscriptChunk[],
  start: number,
  end: number,
): SegmentCue[] {
  return chunks
    .filter((chunk) => chunk.end > start && chunk.start < end)
    .map((chunk) => ({
      start: Math.max(0, chunk.start - start),
      end: Math.min(end, chunk.end) - start,
      text: chunk.text,
    }))
    .sort((a, b) => a.start - b.start);
}
