import { DispatchPage } from "../dispatch-page.tsx";
import { clarion, dispatchMetadata, dispatchViewport } from "../firms.ts";

export const metadata = dispatchMetadata(clarion);
export const viewport = dispatchViewport(clarion);

export default function Page() {
  return <DispatchPage firm={clarion} />;
}
