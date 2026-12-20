import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, princeton } from "../firms.ts";

export const metadata = dispatchMetadata(princeton);

export default function Page() {
  return <DispatchPage firm={princeton} />;
}
