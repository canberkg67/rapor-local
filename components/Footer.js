export default function Footer() {
  return (
    <footer className="header-footer-background w-full py-4 border-t text-center text-sm text-muted-foreground">
      &copy; {new Date().getFullYear()} ReportBox - Personal Project for Portfolio - Built with NextJS, NextAuth, Tailwind, Prisma, and Neon.
    </footer>
  )
}
