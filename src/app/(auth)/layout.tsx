import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>
      <Footer />
    </div>
  );
}
