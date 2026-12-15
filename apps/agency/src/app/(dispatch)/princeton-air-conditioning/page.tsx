import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, princeton } from "../firms.ts";

export const metadata = dispatchMetadata(
  princeton,
  "princeton-air-conditioning"
);

export default function Page() {
  return <DispatchPage firm={princeton} />;
}
