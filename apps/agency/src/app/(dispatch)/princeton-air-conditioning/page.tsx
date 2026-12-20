import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, princeton } from "../firms.ts";

export const metadata = dispatchMetadata(princeton);
export const viewport = dispatchViewport(princeton);

export default function Page() {
  return <DispatchPage firm={princeton} />;
}
