"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-80 place-items-center rounded-3xl border border-border bg-card">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
}

// Every tool is its own download and runs only in the browser.
const ImageConverterTool = dynamic(() => import("@/components/tools/image/ImageConverterTool").then((m) => m.ImageConverterTool), { ssr: false, loading: Loading });
const RemoveBgTool = dynamic(() => import("@/components/tools/image/RemoveBgTool").then((m) => m.RemoveBgTool), { ssr: false, loading: Loading });
const PassportPhotoTool = dynamic(() => import("@/components/tools/image/PassportPhotoTool").then((m) => m.PassportPhotoTool), { ssr: false, loading: Loading });
const BdJobPhotoTool = dynamic(() => import("@/components/tools/image/BdJobPhotoTool").then((m) => m.BdJobPhotoTool), { ssr: false, loading: Loading });
const OcrTool = dynamic(() => import("@/components/tools/image/OcrTool").then((m) => m.OcrTool), { ssr: false, loading: Loading });
const ImageResizerTool = dynamic(() => import("@/components/tools/image/BatchImageTools").then((m) => m.ImageResizerTool), { ssr: false, loading: Loading });
const BulkWatermarkTool = dynamic(() => import("@/components/tools/image/BatchImageTools").then((m) => m.BulkWatermarkTool), { ssr: false, loading: Loading });
const ColorPaletteExtractorTool = dynamic(() => import("@/components/tools/image/BatchImageTools").then((m) => m.ColorPaletteExtractorTool), { ssr: false, loading: Loading });
const ImageFrameCropTool = dynamic(() => import("@/components/tools/suite/ImageFrameCropTool").then((m) => m.ImageFrameCropTool), { ssr: false, loading: Loading });
const ExifInspectorTool = dynamic(() => import("@/components/tools/suite/ExifInspectorTool").then((m) => m.ExifInspectorTool), { ssr: false, loading: Loading });
const RemoveAiLabelTool = dynamic(() => import("@/components/tools/image/RemoveAiLabelTool").then((m) => m.RemoveAiLabelTool), { ssr: false, loading: Loading });
const QuoteCardTool = dynamic(() => import("@/components/tools/image/QuoteCardTool").then((m) => m.QuoteCardTool), { ssr: false, loading: Loading });
const PdfEditorTool = dynamic(() => import("@/components/tools/pdf-editor/PdfEditorTool").then((m) => m.PdfEditorTool), { ssr: false, loading: Loading });
const PdfMergeTool = dynamic(() => import("@/components/tools/pdf/PdfTools").then((m) => m.PdfMergeTool), { ssr: false, loading: Loading });
const PdfSplitTool = dynamic(() => import("@/components/tools/pdf/PdfTools").then((m) => m.PdfSplitTool), { ssr: false, loading: Loading });
const PdfCompressTool = dynamic(() => import("@/components/tools/pdf/PdfTools").then((m) => m.PdfCompressTool), { ssr: false, loading: Loading });
const ImageToPdfTool = dynamic(() => import("@/components/tools/pdf/PdfTools").then((m) => m.ImageToPdfTool), { ssr: false, loading: Loading });
const PdfToJpgTool = dynamic(() => import("@/components/tools/pdf/PdfTools").then((m) => m.PdfToJpgTool), { ssr: false, loading: Loading });
const PdfStampTool = dynamic(() => import("@/components/tools/pdf/PdfTools").then((m) => m.PdfStampTool), { ssr: false, loading: Loading });
const VideoTools = dynamic(() => import("@/components/tools/media/VideoTools").then((m) => m.VideoTools), { ssr: false, loading: Loading });
const VideoToAudioTool = dynamic(() => import("@/components/tools/media/VideoToAudioTool").then((m) => m.VideoToAudioTool), { ssr: false, loading: Loading });
const VideoToJpgTool = dynamic(() => import("@/components/tools/media/VideoToJpgTool").then((m) => m.VideoToJpgTool), { ssr: false, loading: Loading });
const AudioToolkitTool = dynamic(() => import("@/components/tools/suite/AudioToolkitTool").then((m) => m.AudioToolkitTool), { ssr: false, loading: Loading });
const AudioRecorderTool = dynamic(() => import("@/components/tools/media/RecorderTools").then((m) => m.AudioRecorderTool), { ssr: false, loading: Loading });
const ScreenRecorderTool = dynamic(() => import("@/components/tools/media/RecorderTools").then((m) => m.ScreenRecorderTool), { ssr: false, loading: Loading });
const SrtConverterTool = dynamic(() => import("@/components/tools/suite/SrtConverterTool").then((m) => m.SrtConverterTool), { ssr: false, loading: Loading });
const BijoyUnicodeTool = dynamic(() => import("@/components/tools/utility/BijoyUnicodeTool").then((m) => m.BijoyUnicodeTool), { ssr: false, loading: Loading });
const WordCounterTool = dynamic(() => import("@/components/tools/text/TextTools").then((m) => m.WordCounterTool), { ssr: false, loading: Loading });
const CaseConverterTool = dynamic(() => import("@/components/tools/text/TextTools").then((m) => m.CaseConverterTool), { ssr: false, loading: Loading });
const LineToolsTool = dynamic(() => import("@/components/tools/text/TextTools").then((m) => m.LineToolsTool), { ssr: false, loading: Loading });
const TextToSpeechTool = dynamic(() => import("@/components/tools/text/TextTools").then((m) => m.TextToSpeechTool), { ssr: false, loading: Loading });
const BanglaNumberConverterTool = dynamic(() => import("@/components/tools/text/TextTools").then((m) => m.BanglaNumberConverterTool), { ssr: false, loading: Loading });
const TextDiffTool = dynamic(() => import("@/components/tools/dev/DevKit").then((m) => m.TextDiffTool), { ssr: false, loading: Loading });
const LoremIpsumTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.LoremIpsumTool), { ssr: false, loading: Loading });
const AgeCalculatorTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.AgeCalculatorTool), { ssr: false, loading: Loading });
const DateDifferenceTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.DateDifferenceTool), { ssr: false, loading: Loading });
const FinanceCalculatorTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.FinanceCalculatorTool), { ssr: false, loading: Loading });
const PercentageCalculatorTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.PercentageCalculatorTool), { ssr: false, loading: Loading });
const UnitConverterTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.UnitConverterTool), { ssr: false, loading: Loading });
const GpaCalculatorTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.GpaCalculatorTool), { ssr: false, loading: Loading });
const BmiCalculatorTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.BmiCalculatorTool), { ssr: false, loading: Loading });
const ZakatCalculatorTool = dynamic(() => import("@/components/tools/calc/Calculators").then((m) => m.ZakatCalculatorTool), { ssr: false, loading: Loading });
const InvoiceGeneratorTool = dynamic(() => import("@/components/tools/suite/InvoiceGeneratorTool").then((m) => m.InvoiceGeneratorTool), { ssr: false, loading: Loading });
const QrGeneratorTool = dynamic(() => import("@/components/tools/utility/QrGeneratorTool").then((m) => m.QrGeneratorTool), { ssr: false, loading: Loading });
const YoutubeThumbnailTool = dynamic(() => import("@/components/tools/social/SocialTools").then((m) => m.YoutubeThumbnailTool), { ssr: false, loading: Loading });
const HashtagFormatterTool = dynamic(() => import("@/components/tools/social/SocialTools").then((m) => m.HashtagFormatterTool), { ssr: false, loading: Loading });
const UtmLinkBuilderTool = dynamic(() => import("@/components/tools/social/SocialTools").then((m) => m.UtmLinkBuilderTool), { ssr: false, loading: Loading });
const SocialDownloaderTool = dynamic(() => import("@/components/tools/social/SocialTools").then((m) => m.SocialDownloaderTool), { ssr: false, loading: Loading });
const OgPreviewTool = dynamic(() => import("@/components/tools/dev/DevKit").then((m) => m.OgPreviewTool), { ssr: false, loading: Loading });
const JsonFormatterTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.JsonFormatterTool), { ssr: false, loading: Loading });
const DataConverterTool = dynamic(() => import("@/components/tools/suite/DataConverterTool").then((m) => m.DataConverterTool), { ssr: false, loading: Loading });
const PasswordGeneratorTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.PasswordGeneratorTool), { ssr: false, loading: Loading });
const FaviconGeneratorTool = dynamic(() => import("@/components/tools/suite/FaviconGeneratorTool").then((m) => m.FaviconGeneratorTool), { ssr: false, loading: Loading });
const Base64Tool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.Base64Tool), { ssr: false, loading: Loading });
const UrlEncoderTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.UrlEncoderTool), { ssr: false, loading: Loading });
const ColorConverterTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.ColorConverterTool), { ssr: false, loading: Loading });
const RegexTesterTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.RegexTesterTool), { ssr: false, loading: Loading });
const TimestampConverterTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.TimestampConverterTool), { ssr: false, loading: Loading });
const JwtDecoderTool = dynamic(() => import("@/components/tools/dev/DevKit").then((m) => m.JwtDecoderTool), { ssr: false, loading: Loading });
const UuidHashTool = dynamic(() => import("@/components/tools/dev/DevKit").then((m) => m.UuidHashTool), { ssr: false, loading: Loading });
const MarkdownPreviewTool = dynamic(() => import("@/components/tools/dev/DevTools").then((m) => m.MarkdownPreviewTool), { ssr: false, loading: Loading });
const SvgCleanerTool = dynamic(() => import("@/components/tools/dev/DevKit").then((m) => m.SvgCleanerTool), { ssr: false, loading: Loading });

const TOOL_VIEWS: Record<string, React.ReactElement> = {
  "image-compressor": <ImageConverterTool mode="compress" />,
  "image-converter": <ImageConverterTool mode="convert" />,
  "remove-bg": <RemoveBgTool />,
  "passport-photo": <PassportPhotoTool />,
  "bd-job-photo": <BdJobPhotoTool />,
  "image-to-text": <OcrTool />,
  "image-resizer": <ImageResizerTool />,
  "bulk-watermark": <BulkWatermarkTool />,
  "color-palette-extractor": <ColorPaletteExtractorTool />,
  "image-frame-crop": <ImageFrameCropTool />,
  "exif-inspector": <ExifInspectorTool />,
  "remove-ai-label": <RemoveAiLabelTool />,
  "bangla-quote-card": <QuoteCardTool />,
  "pdf-editor": <PdfEditorTool />,
  "pdf-merge": <PdfMergeTool />,
  "pdf-split": <PdfSplitTool />,
  "pdf-compress": <PdfCompressTool />,
  "image-to-pdf": <ImageToPdfTool />,
  "pdf-to-jpg": <PdfToJpgTool />,
  "pdf-stamp": <PdfStampTool />,
  "video-compressor": <VideoTools mode="compress" />,
  "video-trimmer": <VideoTools mode="trim" />,
  "mute-video": <VideoTools mode="mute" />,
  "video-to-gif": <VideoTools mode="gif" />,
  "video-to-audio": <VideoToAudioTool />,
  "video-to-jpg": <VideoToJpgTool />,
  "audio-toolkit": <AudioToolkitTool mode="speed" />,
  "audio-cutter": <AudioToolkitTool mode="cut" />,
  "audio-recorder": <AudioRecorderTool />,
  "screen-recorder": <ScreenRecorderTool />,
  "srt-converter": <SrtConverterTool />,
  "bijoy-unicode": <BijoyUnicodeTool />,
  "word-counter": <WordCounterTool />,
  "case-converter": <CaseConverterTool />,
  "text-line-tools": <LineToolsTool />,
  "text-to-speech": <TextToSpeechTool />,
  "bangla-number-converter": <BanglaNumberConverterTool />,
  "text-diff": <TextDiffTool />,
  "lorem-ipsum": <LoremIpsumTool />,
  "age-calculator": <AgeCalculatorTool />,
  "date-difference": <DateDifferenceTool />,
  "bd-finance-calc": <FinanceCalculatorTool />,
  "percentage-calculator": <PercentageCalculatorTool />,
  "unit-converter": <UnitConverterTool />,
  "gpa-calculator": <GpaCalculatorTool />,
  "bmi-calculator": <BmiCalculatorTool />,
  "zakat-calculator": <ZakatCalculatorTool />,
  "invoice-generator": <InvoiceGeneratorTool />,
  "qr-generator": <QrGeneratorTool />,
  "youtube-thumbnail": <YoutubeThumbnailTool />,
  "hashtag-formatter": <HashtagFormatterTool />,
  "utm-link-builder": <UtmLinkBuilderTool />,
  "social-video-downloader": <SocialDownloaderTool />,
  "og-preview": <OgPreviewTool />,
  "json-formatter": <JsonFormatterTool />,
  "data-converter": <DataConverterTool />,
  "password-generator": <PasswordGeneratorTool />,
  "favicon-generator": <FaviconGeneratorTool />,
  "base64-tool": <Base64Tool />,
  "url-encoder": <UrlEncoderTool />,
  "color-converter": <ColorConverterTool />,
  "regex-tester": <RegexTesterTool />,
  "timestamp-converter": <TimestampConverterTool />,
  "jwt-decoder": <JwtDecoderTool />,
  "uuid-generator": <UuidHashTool />,
  "markdown-preview": <MarkdownPreviewTool />,
  "svg-cleaner": <SvgCleanerTool />,
};

export function ToolRenderer({ id }: { id: string }) {
  return TOOL_VIEWS[id] ?? null;
}
