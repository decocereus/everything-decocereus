import EditorLoader from "@/components/editor-loader.tsx";

// Holds no board data, so the CDN can serve it without waiting for a server to
// start. The browser reads the board through the API, which checks the session.
export const generateStaticParams = () => [];

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditorLoader boardId={id} />;
}
