import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, jordan } from "../firms.ts";

export const metadata = dispatchMetadata(jordan);
export const viewport = dispatchViewport(jordan);

export default function Page() {
  return <DispatchPage firm={jordan} />;
}
