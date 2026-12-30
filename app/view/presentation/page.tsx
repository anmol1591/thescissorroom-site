import { PdfViewer } from "@/components/PdfViewer";

export const metadata = {
  title: "Aesthetics and PMU Services",
  robots: { index: false, follow: false },
};

export default function PresentationViewPage() {
  return <PdfViewer title="Aesthetics & PMU Services" src="/api/pdf/presentation" />;
}
