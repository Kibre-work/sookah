import Link from "next/link";
import CategoryForm from "@/features/categories/components/CategoryForm";

export default function NewCategoryPage() {
  return (
    <main className="page">
      <Link href="/admin/categories" className="back-link">
        Back to categories
      </Link>
      <h1 className="page-title">Add tile</h1>
      <CategoryForm />
    </main>
  );
}