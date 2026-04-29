import ProfSidebar from "@/components/prof/ProfSidebar";
import ProfHeader from "@/components/prof/ProfHeader";

export default function ProfLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <ProfSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ProfHeader />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
