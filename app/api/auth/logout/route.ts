import { cookies } from "next/headers";
import { ok } from "@/lib/http";
export async function POST() { cookies().delete("ms"); return ok(); }
