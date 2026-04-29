import ParentSidebar from "@/components/parent/ParentSidebar";
import ParentHeader from "@/components/parent/ParentHeader";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <ParentSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <ParentHeader />
        <main className="flex-1 p-6 overflow-auto pb-24">{children}</main>

        {/* Chatbot FAB */}
        <div className="fixed bottom-6 right-6 z-50">
          <button className="bg-violet-600 hover:bg-violet-700 text-white rounded-full shadow-xl px-5 py-3 text-sm font-semibold flex items-center gap-2 transition-colors">
            💬 Assistant école
          </button>
        </div>
      </div>
    </div>
  );
}
