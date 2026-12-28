import PackageDetails from "@/components/packages/PackageDetails";

export default async function PackageDetailsPage({ params }) {
  const { id } = await params;
  return <PackageDetails id={id} />;
}