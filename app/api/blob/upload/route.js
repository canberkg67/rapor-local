import { handleUpload } from "@vercel/blob/client"
import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"

export async function POST(request) {
  let body

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  if (body?.type === "blob.generate-client-token") {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  try {
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ["application/pdf"],
      }),
      onUploadCompleted: async () => {},
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error("Blob upload error:", error)
    return NextResponse.json(
      { error: "Unable to authorize or complete the upload" },
      { status: 500 },
    )
  }
}
