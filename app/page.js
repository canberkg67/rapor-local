import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { LoginButton } from "@/components/LoginButton";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar user={session?.user} />

      <main className="dotted-background flex-grow flex items-center px-6 py-12">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-2">
          <div className="text-left">
            <h1 className="mb-4 text-5xl font-bold">ReportBox</h1>
            <p className="mb-6 max-w-xl text-lg text-muted-foreground">
              This is a demo for testing out authentication and uploading in NextJS.
              Login with your Google account to access the dashboard and upload your reports only as PDFs.
            </p>

            {!session ? <LoginButton /> : (
              <Button asChild variant="secondary">
                <a href="/dashboard">Go to Dashboard</a>
              </Button>
            )}
          </div>

          <div className="flex justify-center md:justify-end">
            <Image
              src="/reportimage.png"
              alt="Report document illustration"
              width={500}
              height={500}
              priority
              className="h-auto w-full max-w-sm object-contain md:max-w-md"
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
