import { isAuthorized, unauthorized, verifyRenderToken } from "@/lib/auth.ts";
import {
  deleteBoard,
  NotFoundError,
  openBoard,
  renameBoard,
} from "@/lib/boards.ts";

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  const rt = new URL(req.url).searchParams.get("rt") ?? undefined;
  if (!((await isAuthorized(req)) || (await verifyRenderToken(rt, id)))) {
    return unauthorized();
  }
  try {
    return Response.json(await openBoard(id));
  } catch (e) {
    if (e instanceof NotFoundError) {
      return Response.json({ error: e.message }, { status: 404 });
    }
    throw e;
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAuthorized(req))) {
    return unauthorized();
  }
  const { id } = await params;
  const { name } = (await req.json()) as { name?: string };
  if (!name?.trim()) {
    return Response.json({ error: "name required" }, { status: 400 });
  }
  await renameBoard(id, name.trim());
  return Response.json({ ok: true });
}

export async function DELETE(req: Request, { params }: Ctx) {
  if (!(await isAuthorized(req))) {
    return unauthorized();
  }
  const { id } = await params;
  await deleteBoard(id);
  return Response.json({ ok: true });
}
