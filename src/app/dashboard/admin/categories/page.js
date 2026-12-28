"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import { api } from "@/lib/api";

const isUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

const EMPTY = { name: "", description: "", image: "" };

function CategoryDialog({ category, onClose, onSaved }) {
  const isEdit = Boolean(category?._id);
  const [form, setForm] = useState(
    isEdit ? { name: category.name, description: category.description, image: category.image } : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const e = {};
    const name = form.name.trim();
    if (name.length < 2 || name.length > 60) e.name = "Name must be 2 to 60 characters";
    const d = form.description.trim().length;
    if (d < 10 || d > 300) e.description = "Description must be 10 to 300 characters";
    if (!isUrl(form.image.trim())) e.image = "Enter a valid image URL (https://...)";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await api(isEdit ? `/api/categories/${category._id}` : "/api/categories", {
        method: isEdit ? "PUT" : "POST",
        auth: true,
        body: {
          name: form.name.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
        },
      });
      toast.success(isEdit ? "Category updated" : "Category created");
      onSaved();
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-md space-y-4 rounded-xl bg-background p-6 shadow-lg">
        <h2 className="font-serif text-xl font-bold">{isEdit ? "Edit category" : "Add category"}</h2>

        <div className="space-y-2">
          <Label htmlFor="cat-name">Name</Label>
          <Input id="cat-name" value={form.name} onChange={set("name")} placeholder="Wedding" />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cat-description">Description</Label>
          <Textarea id="cat-description" rows={3} value={form.description} onChange={set("description")} />
          {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cat-image">Image URL</Label>
          <Input id="cat-image" value={form.image} onChange={set("image")} placeholder="https://..." />
          {errors.image && <p className="text-xs text-destructive">{errors.image}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function AdminCategories() {
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, category = edit
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    api("/api/categories")
      .then((res) => setCategories(res.data))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api(`/api/categories/${toDelete._id}`, { method: "DELETE", auth: true });
      toast.success("Category deleted");
      setToDelete(null);
      load();
    } catch (e) {
      toast.error(e.message); // e.g. "Category is used by existing packages"
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold">Categories</h1>
          <p className="text-muted-foreground">Occasions customers can browse packages by.</p>
        </div>
        <Button onClick={() => setEditing({})}>
          <Plus className="size-4" />
          Add category
        </Button>
      </div>

      {error ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">{error}</p>
      ) : !categories ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : categories.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
          No categories yet. Add your first one.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.image} alt="" className="size-12 rounded-md object-cover" />
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-md text-muted-foreground">
                    <p className="line-clamp-2">{c.description}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditing(c)}>
                        <Pencil className="size-4" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setToDelete(c)}>
                        <Trash2 className="size-4 text-destructive" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {editing && (
        <CategoryDialog
          key={editing._id || "new"}
          category={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this category?"
        description={`"${toDelete?.name}" will be removed. Categories used by existing packages cannot be deleted.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}