import { DispatchPage } from "../dispatch-page.tsx";
import { diablo, dispatchMetadata, dispatchViewport } from "../firms.ts";

export const metadata = dispatchMetadata(diablo);
export const viewport = dispatchViewport(diablo);

export default function Page() {
  return <DispatchPage firm={diablo} />;
}
