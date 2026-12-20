import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, rocket } from "../firms.ts";

export const metadata = dispatchMetadata(rocket);
export const viewport = dispatchViewport(rocket);

export default function Page() {
  return <DispatchPage firm={rocket} />;
}
