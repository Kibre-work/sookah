import Link from "next/link";
import PackageForm from "@/features/packages/components/PackageForm";

export default function NewPackagePage() {
  return (
    <main className="page">
      <Link href="/admin/packages" className="back-link">
        Back to packages
      </Link>
      <h1 className="page-title">Add package</h1>
      <PackageForm />
    </main>
  );
}