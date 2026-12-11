"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { upload } from "@vercel/blob/client"
import toast from "react-hot-toast"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
    }
  }, [status, router])

  if (status === "loading") {
    return <div className="p-10 text-center">Loading...</div>
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!file) return toast.error("PDF dosyası seçilmedi.")
    if (file.type && file.type !== "application/pdf") {
      return toast.error("Only PDF files are accepted.")
    }

    try {
      setUploading(true)

      const filename = `${Date.now()}-${file.name}`
      const blob = await upload(filename, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
      })

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          url: blob.url,
        }),
      })

      if (!response.ok) {
        throw new Error("Server error: PDF could not be uploaded.")
      }

      toast.success("PDF successfully uploaded.")
    } catch (err) {
      console.error("Upload error:", err)
      toast.error("An error occurred while uploading the PDF.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={session.user} />

      <main className="flex-grow p-8 max-w-2xl mx-auto w-full">
        <h1 className="text-3xl font-bold mb-6">Upload a PDF</h1>

        <form onSubmit={handleUpload} className="space-y-4">
          <input
            type="file"
            accept="application/pdf"
            required
            onChange={(e) => setFile(e.target.files[0])}
            className="block w-full file:border file:rounded file:px-4 file:py-2 file:bg-primary file:text-white"
          />
          <Button type="submit" disabled={uploading}>
            {uploading ? "Uploading..." : "Upload"}
          </Button>
        </form>
      </main>

      <Footer />
    </div>
  )
}
