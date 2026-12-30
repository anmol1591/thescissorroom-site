import { PdfViewer } from "@/components/PdfViewer";

export const metadata = {
  title: "Salon Services Catalog",
  robots: { index: false, follow: false },
};

export default function CatalogViewPage() {
  return <PdfViewer title="Salon Services Catalog" src="/api/pdf/catalog" />;
}
