import { Suspense } from "react";
import Link from "next/link";
import { getAdminCategories } from "@/features/products/queries";
import ProductForm from "@/features/products/components/ProductForm";

async function NewProductContent() {
  const categories = await getAdminCategories(); // checks requireAdmin()

  return (
    <main className="page">
      <Link href="/admin/products" className="back-link">
        Back to products
      </Link>
      <h1 className="page-title">Add product</h1>
      <ProductForm categories={categories} />
    </main>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={null}>
      <NewProductContent />
    </Suspense>
  );
}