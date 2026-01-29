"use client";
import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export default function UserSidebarDrawer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Burger button always visible */}
      <div className="fixed top-4 left-4 z-50">
        <Button variant="ghost" size="icon" onClick={() => setOpen(true)}>
          <Menu className="h-6 w-6" />
        </Button>
      </div>
      {/* Sidebar drawer */}
      {open && (
        <div className="fixed inset-0 z-[1000] flex">
          <div className="w-64 bg-white dark:bg-gray-900 border-r h-full shadow-lg animate-slide-in-left">
            <div className="flex justify-end p-2">
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            <Sidebar />
          </div>
          <div className="flex-1 bg-black/30" onClick={() => setOpen(false)} />
        </div>
      )}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto w-full">{children}</main>
    </div>
  );
}
