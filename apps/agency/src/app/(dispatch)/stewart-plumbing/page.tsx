import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, stewart } from "../firms.ts";

export const metadata = dispatchMetadata(stewart);
export const viewport = dispatchViewport(stewart);

export default function Page() {
  return <DispatchPage firm={stewart} />;
}
