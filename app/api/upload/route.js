import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const pdfs = await prisma.pdf.findMany({
      where: { userEmail: session.user.email },
      select: {
        id: true,
        name: true,
        url: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(pdfs)
  } catch (err) {
    console.error("PDF list error:", err)
    return NextResponse.json({ error: "Unable to load PDFs" }, { status: 500 })
  }
}

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { name, url } = body

    if (!name || !url) {
      return NextResponse.json({ error: "Missing file name or url" }, { status: 400 })
    }

    // Ensure user exists
    await prisma.user.upsert({
      where: { email: session.user.email },
      update: {},
      create: {
        email: session.user.email,
        name: session.user.name,
        image: session.user.image || null,
      },
    })

    // Save PDF metadata
    await prisma.pdf.create({
      data: {
        name,
        url,
        userEmail: session.user.email,
      },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Upload error:", err)
    return NextResponse.json({ error: err.message || "Unknown server error" }, { status: 500 })
  }
}
