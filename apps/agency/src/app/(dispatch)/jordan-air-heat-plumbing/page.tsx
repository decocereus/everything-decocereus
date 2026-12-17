import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, jordan } from "../firms.ts";

export const metadata = dispatchMetadata(jordan, "jordan-air-heat-plumbing");

export default function Page() {
  return <DispatchPage firm={jordan} />;
}
