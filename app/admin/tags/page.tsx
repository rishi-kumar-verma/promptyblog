"use client";

import useSWR from "swr";
import { useState } from "react";
import { Tag as TagIcon, Plus, Trash2 } from "lucide-react";

interface Tag {
  _id: string;
  name: string;
  slug: string;
}

export default function AdminTagsPage() {
  const { data, mutate } = useSWR<{ tags: Tag[] }>("/api/tags");
  const [name, setName] = useState("");
  const tags = data?.tags || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setName("");
    mutate();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this tag?")) return;
    await fetch(`/api/tags/${id}`, { method: "DELETE" });
    mutate();
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <TagIcon className="w-7 h-7" /> Tags
        </h1>
        <p className="text-muted-foreground mt-1">Manage post tags</p>
      </div>

      <form onSubmit={handleCreate} className="flex gap-2 mb-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New tag name..."
          className="flex-1 px-4 py-2 rounded-lg bg-card border border-border focus:outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium flex items-center gap-2 hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      {tags.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <TagIcon className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">No tags yet</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (
            <div
              key={t._id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border"
            >
              <span className="text-sm">#{t.name}</span>
              <button
                onClick={() => handleDelete(t._id)}
                className="text-red-500 hover:text-red-600"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
