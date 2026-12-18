import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminPackage } from "@/features/packages/admin-queries";
import PackageForm from "@/features/packages/components/PackageForm";

async function EditPackageContent({ params }) {
  const { id } = await params;
  const pkg = await getAdminPackage(id); // checks requireAdmin()
  if (!pkg) notFound();

  return (
    <main className="page">
      <Link href="/admin/packages" className="back-link">
        Back to packages
      </Link>
      <h1 className="page-title">Edit package</h1>
      <PackageForm pkg={pkg} />
    </main>
  );
}

export default function EditPackagePage({ params }) {
  return (
    <Suspense fallback={null}>
      <EditPackageContent params={params} />
    </Suspense>
  );
}