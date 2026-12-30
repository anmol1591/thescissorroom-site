import { StaffHeader } from "./StaffHeader";

export function PdfViewer({ title, src }: { title: string; src: string }) {
  return (
    <>
      <StaffHeader />
      <main className="pdf-view">
        <div className="shell">
          <p className="kicker">The Scissor Room</p>
          <h1 className="display mt-3 text-4xl md:text-5xl">{title}</h1>
          <iframe className="pdf-view-frame" title={title} src={`${src}#toolbar=0&navpanes=0&scrollbar=1`} />
        </div>
      </main>
    </>
  );
}
