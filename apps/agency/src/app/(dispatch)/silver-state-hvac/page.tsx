import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, silverstate } from "../firms.ts";

export const metadata = dispatchMetadata(silverstate);
export const viewport = dispatchViewport(silverstate);

export default function Page() {
  return <DispatchPage firm={silverstate} />;
}
