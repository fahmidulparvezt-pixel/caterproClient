"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

const MENU_CATEGORIES = ["Appetizer", "Main Course", "Side Dish", "Dessert", "Beverage"];

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

const isUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

const emptyItem = () => ({ name: "", image: "", description: "", category: "Main Course" });

function toFormState(pkg) {
  if (!pkg) {
    return {
      name: "",
      shortDescription: "",
      description: "",
      category: "",
      image: "",
      gallery: "",
      pricePerPerson: "",
      minGuests: "",
      additionalInfo: "",
      status: "published",
      menuItems: [emptyItem()],
    };
  }
  return {
    name: pkg.name || "",
    shortDescription: pkg.shortDescription || "",
    description: pkg.description || "",
    category: pkg.category || "",
    image: pkg.image || "",
    gallery: (pkg.gallery || []).join("\n"),
    pricePerPerson: String(pkg.pricePerPerson ?? ""),
    minGuests: String(pkg.minGuests ?? ""),
    additionalInfo: pkg.additionalInfo || "",
    // the API only accepts published or draft
    status: pkg.status === "published" ? "published" : "draft",
    menuItems: pkg.menuItems?.length
      ? pkg.menuItems.map((m) => ({
          name: m.name || "",
          image: m.image || "",
          description: m.description || "",
          category: m.category || "Main Course",
        }))
      : [emptyItem()],
  };
}

function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function PackageForm({ pkg = null }) {
  const router = useRouter();
  const isEdit = Boolean(pkg);
  const [form, setForm] = useState(() => toFormState(pkg));
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api("/api/categories")
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setItem = (index, key, value) =>
    setForm((f) => ({
      ...f,
      menuItems: f.menuItems.map((m, i) => (i === index ? { ...m, [key]: value } : m)),
    }));
  const addItem = () => setForm((f) => ({ ...f, menuItems: [...f.menuItems, emptyItem()] }));
  const removeItem = (index) =>
    setForm((f) => ({ ...f, menuItems: f.menuItems.filter((_, i) => i !== index) }));

  const galleryList = () =>
    form.gallery
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

  function validate() {
    const e = {};
    if (form.name.trim().length < 3) e.name = "Name must be at least 3 characters";
    const sd = form.shortDescription.trim().length;
    if (sd < 10 || sd > 200) e.shortDescription = "Short description must be 10 to 200 characters";
    if (form.description.trim().length < 30) e.description = "Description must be at least 30 characters";
    if (form.category.trim().length < 2) e.category = "Choose or type a category";
    if (!isUrl(form.image.trim())) e.image = "Enter a valid image URL (https://...)";
    const gallery = galleryList();
    if (gallery.length > 6) e.gallery = "Maximum 6 gallery images";
    else if (gallery.some((u) => !isUrl(u))) e.gallery = "Every gallery line must be a valid URL";
    const price = Number(form.pricePerPerson);
    if (!(price > 0)) e.pricePerPerson = "Enter a price greater than 0";
    const min = Number(form.minGuests);
    if (!Number.isInteger(min) || min < 1) e.minGuests = "Enter a whole number, 1 or more";
    if (form.menuItems.length === 0) e.menu = "Add at least one menu item";
    else if (form.menuItems.some((m) => m.name.trim().length < 2))
      e.menu = "Every menu item needs a name (at least 2 characters)";
    else if (form.menuItems.some((m) => m.image.trim() && !isUrl(m.image.trim())))
      e.menu = "Menu item images must be valid URLs or left empty";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setLoading(true);
    const body = {
      name: form.name.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      image: form.image.trim(),
      gallery: galleryList(),
      pricePerPerson: Number(form.pricePerPerson),
      minGuests: Number(form.minGuests),
      additionalInfo: form.additionalInfo.trim(),
      status: form.status,
      menuItems: form.menuItems.map((m) => ({
        name: m.name.trim(),
        image: m.image.trim(),
        description: m.description.trim(),
        category: m.category,
      })),
    };
    try {
      await api(isEdit ? `/api/packages/${pkg._id}` : "/api/packages", {
        method: isEdit ? "PUT" : "POST",
        auth: true,
        body,
      });
      toast.success(isEdit ? "Package updated" : "Package created");
      router.push("/dashboard/manager/packages");
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Package details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Field label="Package name" htmlFor="name" error={errors.name}>
            <Input id="name" value={form.name} onChange={set("name")} placeholder="Classic Wedding Feast" />
          </Field>

          <Field label="Category" htmlFor="category" error={errors.category} hint="Pick a suggestion or type your own">
            <Input id="category" list="category-list" value={form.category} onChange={set("category")} placeholder="Wedding" />
            <datalist id="category-list">
              {categories.map((c) => (
                <option key={c._id} value={c.name} />
              ))}
            </datalist>
          </Field>

          <div className="md:col-span-2">
            <Field label="Short description" htmlFor="shortDescription" error={errors.shortDescription} hint="Shown on package cards (10 to 200 characters)">
              <Input id="shortDescription" value={form.shortDescription} onChange={set("shortDescription")} />
            </Field>
          </div>

          <div className="md:col-span-2">
            <Field label="Full description" htmlFor="description" error={errors.description}>
              <Textarea id="description" rows={5} value={form.description} onChange={set("description")} />
            </Field>
          </div>

          <Field label="Price per person (৳)" htmlFor="pricePerPerson" error={errors.pricePerPerson}>
            <Input id="pricePerPerson" type="number" min="1" value={form.pricePerPerson} onChange={set("pricePerPerson")} />
          </Field>

          <Field label="Minimum guests" htmlFor="minGuests" error={errors.minGuests}>
            <Input id="minGuests" type="number" min="1" value={form.minGuests} onChange={set("minGuests")} />
          </Field>

          <div className="md:col-span-2">
            <Field label="Main image URL" htmlFor="image" error={errors.image}>
              <Input id="image" value={form.image} onChange={set("image")} placeholder="https://..." />
            </Field>
          </div>

          <div className="md:col-span-2">
            <Field label="Gallery image URLs (optional)" htmlFor="gallery" error={errors.gallery} hint="One URL per line, up to 6">
              <Textarea id="gallery" rows={3} value={form.gallery} onChange={set("gallery")} />
            </Field>
          </div>

          <div className="md:col-span-2">
            <Field label="Additional info (optional)" htmlFor="additionalInfo">
              <Textarea id="additionalInfo" rows={3} maxLength={1000} value={form.additionalInfo} onChange={set("additionalInfo")} />
            </Field>
          </div>

          <Field label="Visibility" htmlFor="status">
            <select id="status" className={selectClass} value={form.status} onChange={set("status")}>
              <option value="published">Published (visible to customers)</option>
              <option value="draft">Draft (hidden)</option>
            </select>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Menu items</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="size-4" />
            Add item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {form.menuItems.map((m, i) => (
            <div key={i} className="grid gap-3 rounded-lg border p-4 md:grid-cols-2">
              <Input
                value={m.name}
                onChange={(e) => setItem(i, "name", e.target.value)}
                placeholder="Item name"
                aria-label={`Menu item ${i + 1} name`}
              />
              <select
                className={selectClass}
                value={m.category}
                onChange={(e) => setItem(i, "category", e.target.value)}
                aria-label={`Menu item ${i + 1} category`}
              >
                {MENU_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <Input
                value={m.image}
                onChange={(e) => setItem(i, "image", e.target.value)}
                placeholder="Image URL (optional)"
                aria-label={`Menu item ${i + 1} image`}
              />
              <div className="flex gap-2">
                <Input
                  value={m.description}
                  onChange={(e) => setItem(i, "description", e.target.value)}
                  placeholder="Short description (optional)"
                  maxLength={300}
                  aria-label={`Menu item ${i + 1} description`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(i)}
                  disabled={form.menuItems.length === 1}
                  aria-label="Remove item"
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
          {errors.menu && <p className="text-xs text-destructive">{errors.menu}</p>}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : isEdit ? "Save changes" : "Create package"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/dashboard/manager/packages")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}