import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashIp } from "@/lib/hash-ip";

export async function POST(req: NextRequest) {
    const ip =
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        req.headers.get("x-real-ip") ??
        "unknown";

    const ipHash = hashIp(ip);

    try {
        const rows = await prisma.$queryRaw<{ count: number }[]>`
            WITH ins AS (
                INSERT INTO "UniqueVisitor" ("ipHash")
                VALUES (${ipHash})
                ON CONFLICT ("ipHash") DO NOTHING
            )
            SELECT COUNT(*)::int AS count FROM "UniqueVisitor"
        `;
        const count = rows[0]?.count ?? 0;
        return NextResponse.json({ count });
    } catch (err) {
        console.error("visitor upsert/count failed", err);
        const count = await prisma.uniqueVisitor.count();
        return NextResponse.json({ count });
    }
}

export async function GET() {
    const count = await prisma.uniqueVisitor.count();
    return NextResponse.json({ count });
}
