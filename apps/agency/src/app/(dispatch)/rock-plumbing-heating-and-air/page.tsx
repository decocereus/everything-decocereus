import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, dispatchViewport, rock } from "../firms.ts";

export const metadata = dispatchMetadata(rock);
export const viewport = dispatchViewport(rock);

export default function Page() {
  return <DispatchPage firm={rock} />;
}
