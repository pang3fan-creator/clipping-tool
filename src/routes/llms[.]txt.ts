import { createFileRoute } from '@tanstack/react-router';
import { getBaseUrl } from '@/lib/urls';

/**
 * /llms.txt —— 给 AI 系统看的站点说明，格式见 https://llmstxt.org。
 *
 * 为什么值得有一个：Google 明说 AI 搜索不需要额外文件，靠的还是普通 SEO；
 * 但 ChatGPT / Claude / Perplexity 这类引擎会读机器可读的站点说明。成本只有
 * 一个静态响应，不影响任何已有页面。
 *
 * 内容和 robots.txt 一样直接写在这里：这是机器读的文件，不是页面文案。
 */
export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const base = getBaseUrl().replace(/\/$/, '');
        const body = `# ClippingTool

> A clipping tool that turns a long video into vertical 9:16 clips with captions burned in. The file never leaves the user's computer: decoding, speech recognition and the H.264 render all run inside the browser tab.

ClippingTool is free, needs no account and adds no watermark. There is no upload endpoint and no server-side GPU, so nothing is metered by the minute: a clip costs the same whether the source is thirty seconds or three hours. It is built for podcasters, course creators and anyone with interview or webinar footage who would rather not hand the raw file to a third party.

What it does not do: face tracking, automatic publishing to social platforms, multi-language dubbing, or footage where the subject moves around the frame. The export always uses a fixed centre crop.

## Pages

- [Clipping tool](${base}/): the tool itself. Drop a file, pick clips, export a captioned 1080x1920 MP4.
- [AI clipping tool](${base}/ai-clipping-tool): what the AI step actually is — Whisper transcribing on the local GPU through WebGPU — and where that approach stops being reliable.
- [Free clipping tool](${base}/free-clipping-tool): why it is free (no server, no rented GPU) and exactly what "no watermark" covers.
- [Alternatives](${base}/alternatives): honest comparison with Opus Clip, Vizard, Eklipse and OpenShorts on where processing happens, whether the file is uploaded, and who each one suits.
- [How it works](${base}/how-it-works): the four-step pipeline, what leaves the device (nothing), and the browser and hardware requirements.

## Facts

- Price: free. No tiers, no trial, no account, no card.
- Processing: entirely client-side. Requires WebGPU (Chrome or Edge 113+, Safari 26+).
- Output: 1080x1920 H.264 MP4 at 30 fps, captions burned into the frames, original audio passed through.
- Crop: fixed centre crop. A subject that drifts to one side gets cropped out.
- Nothing is uploaded, and no analytics are attached to the video.
- Legal: [Terms](${base}/terms), [Privacy](${base}/privacy), [Cookies](${base}/cookie).
`;

        return new Response(body, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
          },
        });
      },
    },
  },
});
