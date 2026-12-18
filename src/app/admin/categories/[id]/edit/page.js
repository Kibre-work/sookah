import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminCategory } from "@/features/categories/admin-queries";
import CategoryForm from "@/features/categories/components/CategoryForm";

async function EditCategoryContent({ params }) {
  const { id } = await params;
  const category = await getAdminCategory(id); // checks requireAdmin()
  if (!category) notFound();

  return (
    <main className="page">
      <Link href="/admin/categories" className="back-link">
        Back to categories
      </Link>
      <h1 className="page-title">Edit tile</h1>
      <CategoryForm category={category} />
    </main>
  );
}

export default function EditCategoryPage({ params }) {
  return (
    <Suspense fallback={null}>
      <EditCategoryContent params={params} />
    </Suspense>
  );
}