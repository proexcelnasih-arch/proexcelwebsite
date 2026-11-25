import React from "react"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#F6F8FC]">
      <main className="relative z-10 w-full flex items-center justify-center py-6 sm:py-10">
        {children}
      </main>
    </div>
  )
}
