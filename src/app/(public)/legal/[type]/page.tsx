import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LegalPage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const page = await prisma.websitePage.findUnique({
    where: { slug: type },
  });

  if (!page) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C3A79]">{page.title}</h1>
        <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {page.content}
        </div>
      </div>
    </div>
  );
}
