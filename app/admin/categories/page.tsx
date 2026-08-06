"use client";

import { useState } from "react";
import useSWR from "swr";
import { motion } from "framer-motion";
import { Plus, FolderTree, Loader2 } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

export default function AdminCategoriesPage() {
  const { data, mutate } = useSWR<{ categories: Category[] }>("/api/categories");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setLoading(false);
    setName("");
    setDescription("");
    setShowForm(false);
    mutate();
  };

  return (
    <div className="p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Categories</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Organize your blog content
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            New Category
          </button>
        </div>

        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            onSubmit={handleAdd}
            className="bg-card border border-border rounded-2xl p-5 mb-6 space-y-3"
          >
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name"
              className="w-full h-11 px-4 rounded-lg bg-secondary focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full p-3 rounded-lg bg-secondary focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-lg border border-border"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}

        {data?.categories?.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.categories.map((cat) => (
              <div
                key={cat._id}
                className="bg-card border border-border rounded-2xl p-5"
              >
                <FolderTree className="w-6 h-6 text-primary mb-2" />
                <h3 className="font-semibold">{cat.name}</h3>
                <p className="text-xs text-muted-foreground mb-2">/{cat.slug}</p>
                {cat.description && (
                  <p className="text-sm text-muted-foreground">
                    {cat.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-border rounded-2xl">
            <FolderTree className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No categories yet</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
