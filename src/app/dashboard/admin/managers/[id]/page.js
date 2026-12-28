import UserDetails from "@/components/dashboard/UserDetails";

export default async function AdminManagerPage({ params }) {
  const { id } = await params;
  return <UserDetails id={id} backHref="/dashboard/admin/managers" />;
}