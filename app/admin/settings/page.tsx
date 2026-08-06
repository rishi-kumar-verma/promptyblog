"use client";

import { Settings, Info } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Settings className="w-7 h-7" /> Site Settings
        </h1>
        <p className="text-muted-foreground mt-1">Configure your platform</p>
      </div>

      <div className="grid gap-4 max-w-3xl">
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Site Information</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Site Name</label>
              <input
                type="text"
                defaultValue="Prompty"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Tagline</label>
              <input
                type="text"
                defaultValue="Modern Blog Platform"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <textarea
                rows={3}
                defaultValue="Share your stories, discover new ideas, and connect with creators worldwide."
                className="w-full px-3 py-2 rounded-lg bg-background border border-border"
              />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Content Moderation</h2>
          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-sm">Require admin approval before publishing</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-sm">Allow comments on posts</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" className="w-4 h-4" />
              <span className="text-sm">Auto-approve comments</span>
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" defaultChecked className="w-4 h-4" />
              <span className="text-sm">Allow new user registration</span>
            </label>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-sm">
          <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-muted-foreground">
            Settings persistence is a placeholder in this build. Wire this form to a
            <code className="px-1 mx-1 rounded bg-background">/api/settings</code> endpoint to save changes to the database.
          </p>
        </div>
      </div>
    </div>
  );
}
