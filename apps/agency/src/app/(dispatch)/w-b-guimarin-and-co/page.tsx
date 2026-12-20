import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, guimarin } from "../firms.ts";

export const metadata = dispatchMetadata(guimarin);
export const viewport = dispatchViewport(guimarin);

export default function Page() {
  return <DispatchPage firm={guimarin} />;
}
