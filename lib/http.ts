import { NextResponse } from "next/server";
export const ok = (d: unknown = { ok: true }) => NextResponse.json(d);
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const publicErr = (e: unknown) => { console.error(e); return fail("Серверийн алдаа гарлаа.", 500); };
