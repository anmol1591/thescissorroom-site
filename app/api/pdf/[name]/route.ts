import { readFile } from "node:fs/promises";
import path from "node:path";

const pdfFiles = {
  catalog: "salon-services-catalog.pdf",
  presentation: "scissor-room-aesthetics-pmu.pdf",
} as const;

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = pdfFiles[name as keyof typeof pdfFiles];
  if (!file) {
    return new Response("Not found", { status: 404 });
  }

  const data = await readFile(path.join(process.cwd(), "content/pdfs", file));
  return new Response(data, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "SAMEORIGIN",
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}
