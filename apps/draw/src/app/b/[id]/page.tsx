import Script from "next/script";
import EditorLoader from "@/components/editor-loader.tsx";
import { NotFoundError, openBoard } from "@/lib/boards.ts";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // Not awaited: the board streams in while the browser loads the editor.
  const board = openBoard(id).catch((e) => {
    if (e instanceof NotFoundError) {
      return null;
    }
    throw e;
  });
  return (
    <>
      <EditorLoader board={board} boardId={id} />
      {/* Publishes the board tools to in-browser agents through WebMCP. */}
      <Script src="/api/mcp?webmcp-script" strategy="afterInteractive" />
    </>
  );
}
