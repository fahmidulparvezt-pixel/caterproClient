import ProfileForm from "@/components/dashboard/ProfileForm";

export default function CustomerProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">My profile</h1>
        <p className="text-muted-foreground">Update your account and contact details.</p>
      </div>
      <ProfileForm />
    </div>
  );
}