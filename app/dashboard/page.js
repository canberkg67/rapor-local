"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { upload } from "@vercel/blob/client"
import { FileText, Trash2 } from "lucide-react"
import toast from "react-hot-toast"

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [pdfs, setPdfs] = useState([])
  const [loadingPdfs, setLoadingPdfs] = useState(true)
  const [pdfsError, setPdfsError] = useState(false)
  const [deletingPdfId, setDeletingPdfId] = useState(null)

  const loadPdfs = useCallback(async () => {
    setLoadingPdfs(true)
    setPdfsError(false)

    try {
      const response = await fetch("/api/upload")
      if (!response.ok) {
        throw new Error("Unable to load PDFs.")
      }

      setPdfs(await response.json())
    } catch (err) {
      console.error("PDF list error:", err)
      setPdfsError(true)
    } finally {
      setLoadingPdfs(false)
    }
  }, [])

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/")
    }
  }, [status, router])

  useEffect(() => {
    if (status === "authenticated") {
      loadPdfs()
    }
  }, [status, loadPdfs])

  if (status === "loading" || !session) {
    return <div className="p-10 text-center">Loading...</div>
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!file) return toast.error("No file selected for upload.")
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

      await loadPdfs()
      toast.success("PDF successfully uploaded.")
    } catch (err) {
      console.error("Upload error:", err)
      toast.error("An error occurred while uploading the PDF.")
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (pdf) => {
    if (!window.confirm(`Delete "${pdf.name}"? This cannot be undone.`)) {
      return
    }

    try {
      setDeletingPdfId(pdf.id)
      const response = await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: pdf.id }),
      })

      if (!response.ok) {
        throw new Error("PDF could not be deleted.")
      }

      setPdfs((currentPdfs) => currentPdfs.filter((item) => item.id !== pdf.id))
      toast.success("PDF deleted.")
    } catch (err) {
      console.error("PDF delete error:", err)
      toast.error("An error occurred while deleting the PDF.")
    } finally {
      setDeletingPdfId(null)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={session.user} />

      <main className="flex-grow p-8 max-w-6xl mx-auto w-full">
        <div className="grid gap-8 md:grid-cols-2 md:gap-12">
          <section>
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
          </section>

          <section>
            <h2 className="text-3xl font-bold mb-6">Uploaded PDFs</h2>
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              {loadingPdfs ? (
                <p className="py-6 text-center text-muted-foreground">Loading PDFs...</p>
              ) : pdfsError ? (
                <p className="py-6 text-center text-destructive">
                  Could not load PDFs. Please refresh the page.
                </p>
              ) : pdfs.length === 0 ? (
                <p className="py-6 text-center text-muted-foreground">
                  Uploaded PDFs will be listed here.
                </p>
              ) : (
                <ul>
                  {pdfs.map((pdf) => (
                    <li key={pdf.id} className="flex items-center gap-2 border-b last:border-b-0">
                      <a
                        href={pdf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-w-0 flex-1 items-center gap-3 px-2 py-4 hover:bg-muted/50"
                      >
                        <FileText className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{pdf.name}</span>
                        <span className="shrink-0 text-sm text-muted-foreground">
                          {new Date(pdf.createdAt).toLocaleDateString()}
                        </span>
                      </a>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={deletingPdfId !== null}
                        onClick={() => handleDelete(pdf)}
                        aria-label={`Delete ${pdf.name}`}
                      >
                        <Trash2 aria-hidden="true" />
                        {deletingPdfId === pdf.id ? "Deleting..." : "Delete"}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
