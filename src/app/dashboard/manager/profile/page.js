import ProfileForm from "@/components/dashboard/ProfileForm";

export default function ManagerProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Business profile</h1>
        <p className="text-muted-foreground">
          Customers see these details on your package pages.
        </p>
      </div>
      <ProfileForm />
    </div>
  );
}