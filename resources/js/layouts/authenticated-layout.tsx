import { ReactNode } from "react";
import { Link } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { route } from "ziggy-js";

interface Props {
  user: any;
  header?: ReactNode;
  children: ReactNode;
}

export default function AuthenticatedLayout({ user, header, children }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ✅ Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-700">لوحة التحكم</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.name}</span>
            <form method="post" action={route("logout")}>
              <Button type="submit" size="sm" variant="destructive">
                تسجيل الخروج
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* ✅ الصفحة */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        {header && <div className="mb-6">{header}</div>}
        {children}
      </main>
    </div>
  );
}
