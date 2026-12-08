import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demoTransactions } from "@/lib/demo-store";
import { endOfDay, endOfMonth, endOfWeek, endOfYear, startOfDay, startOfMonth, startOfWeek, startOfYear } from "date-fns";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const demoCategories = [
    { id: "cat-1", name: "Insumos y repuestos" },
    { id: "cat-2", name: "Alquiler" },
    { id: "cat-3", name: "Sueldos" },
  ];
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ transactions: demoTransactions, categories: demoCategories });
  }

  try {

  const sp = req.nextUrl.searchParams;
  const preset = sp.get("preset") || "month";
  const now = new Date();
  let start = startOfMonth(now);
  let end = endOfMonth(now);

  if (preset === "today") {
    start = startOfDay(now);
    end = endOfDay(now);
  } else if (preset === "week") {
    start = startOfWeek(now, { weekStartsOn: 1 });
    end = endOfWeek(now, { weekStartsOn: 1 });
  } else if (preset === "year") {
    start = startOfYear(now);
    end = endOfYear(now);
  } else if (preset === "date" && sp.get("date")) {
    const d = new Date(`${sp.get("date")}T12:00:00`);
    start = startOfDay(d);
    end = endOfDay(d);
  } else if (preset === "range" && sp.get("from") && sp.get("to")) {
    start = startOfDay(new Date(`${sp.get("from")}T00:00:00`));
    end = endOfDay(new Date(`${sp.get("to")}T23:59:59`));
  }

  const category = sp.get("category") || "";

  const [transactions, categories] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        date: { gte: start, lte: end },
        ...(category ? { category } : {}),
      },
      orderBy: { date: "desc" },
    }),
    prisma.expenseCategory.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ transactions, categories });
  } catch {
    return NextResponse.json({ transactions: demoTransactions, categories: demoCategories });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  if (!body.type || !body.category || !body.amount || !body.description) {
    return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
  }

  const tx = await prisma.transaction.create({
    data: {
      type: body.type,
      category: body.category,
      amount: Number(body.amount),
      date: body.date ? new Date(body.date) : new Date(),
      paymentMethod: body.paymentMethod || "EFECTIVO",
      provider: body.provider || null,
      receiptUrl: body.receiptUrl || null,
      description: body.description,
    },
  });

  return NextResponse.json(tx, { status: 201 });
}
