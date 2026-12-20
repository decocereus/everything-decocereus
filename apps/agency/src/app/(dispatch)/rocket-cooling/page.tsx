import { DispatchPage } from "../dispatch-page.tsx";
import { dispatchMetadata, rocket } from "../firms.ts";

export const metadata = dispatchMetadata(rocket);

export default function Page() {
  return <DispatchPage firm={rocket} />;
}
