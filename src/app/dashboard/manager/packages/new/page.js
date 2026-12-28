import PackageForm from "@/components/dashboard/PackageForm";

export const metadata = { title: "Add package" };

export default function NewPackagePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Add package</h1>
        <p className="text-muted-foreground">Fill in the details customers will see.</p>
      </div>
      <PackageForm />
    </div>
  );
}