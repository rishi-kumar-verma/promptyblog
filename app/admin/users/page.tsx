"use client";

import { useState, Suspense } from "react";
import useSWR from "swr";
import { motion } from "framer-motion";
import { Search, Users as UsersIcon, MoreVertical } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface User {
  _id: string;
  name: string;
  email: string;
  username: string;
  role: "admin" | "creator" | "reader";
  status: "active" | "inactive" | "banned";
  createdAt: string;
}

function AdminUsersContent() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const { data, mutate } = useSWR<{ users: User[] }>(
    `/api/users?role=${roleFilter}&search=${search}`
  );

  const handleRoleChange = async (id: string, role: string) => {
    await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    mutate();
  };

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    mutate();
  };

  return (
    <div className="p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">Users</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage user accounts and permissions
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full h-11 pl-11 pr-4 rounded-xl bg-secondary border border-transparent focus:border-primary focus:bg-background focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {[
              { v: "", l: "All" },
              { v: "admin", l: "Admins" },
              { v: "creator", l: "Creators" },
              { v: "reader", l: "Readers" },
            ].map((r) => (
              <button
                key={r.v}
                onClick={() => setRoleFilter(r.v)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap",
                  roleFilter === r.v
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary hover:bg-secondary/70"
                )}
              >
                {r.l}
              </button>
            ))}
          </div>
        </div>

        {data?.users?.length ? (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-border bg-secondary/30 text-xs font-medium text-muted-foreground uppercase">
              <div className="col-span-4">User</div>
              <div className="col-span-3">Email</div>
              <div className="col-span-2">Role</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1">Actions</div>
            </div>
            <div className="divide-y divide-border">
              {data.users.map((user) => (
                <div
                  key={user._id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 py-4 hover:bg-secondary/30 transition-colors items-center"
                >
                  <div className="col-span-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                      {user.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        @{user.username}
                      </p>
                    </div>
                  </div>
                  <div className="col-span-3 text-sm text-muted-foreground truncate">
                    {user.email}
                  </div>
                  <div className="col-span-2">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className="text-xs px-2 py-1 rounded-md bg-secondary border border-border"
                    >
                      <option value="reader">Reader</option>
                      <option value="creator">Creator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <select
                      value={user.status}
                      onChange={(e) =>
                        handleStatusChange(user._id, e.target.value)
                      }
                      className={cn(
                        "text-xs px-2 py-1 rounded-md border",
                        user.status === "active" && "bg-green-500/10 text-green-600 border-green-500/20",
                        user.status === "inactive" && "bg-secondary",
                        user.status === "banned" && "bg-red-500/10 text-red-600 border-red-500/20"
                      )}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="banned">Banned</option>
                    </select>
                  </div>
                  <div className="col-span-1 text-xs text-muted-foreground">
                    {formatDate(user.createdAt).split(",")[0]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-border rounded-2xl">
            <UsersIcon className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No users found</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-8">Loading...</div>}>
      <AdminUsersContent />
    </Suspense>
  );
}
