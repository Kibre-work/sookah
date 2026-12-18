import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminProduct, getAdminCategories } from "@/features/products/queries";
import ProductForm from "@/features/products/components/ProductForm";

async function EditProductContent({ params }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProduct(id), // checks requireAdmin()
    getAdminCategories(),
  ]);
  if (!product) notFound();

  return (
    <main className="page">
      <Link href="/admin/products" className="back-link">
        Back to products
      </Link>
      <h1 className="page-title">Edit product</h1>
      <ProductForm categories={categories} product={product} />
    </main>
  );
}

export default function EditProductPage({ params }) {
  return (
    <Suspense fallback={null}>
      <EditProductContent params={params} />
    </Suspense>
  );
}