"use client";

import { useState } from "react";
import type { Profile } from "@/modules/profiles/domain/models/Profile";
import type { Vod } from "@/modules/vods/domain/models/Vod";
import { updateRoleAction, deleteVodAction, assignCoachAction } from "@/modules/admin/infrastructure/actions/admin.action";

export default function AdminClientPanel({
  initialProfiles,
  initialVods,
}: {
  initialProfiles: Profile[];
  initialVods: Vod[];
}) {
  const [activeTab, setActiveTab] = useState<"users" | "vods">("users");
  const [isLoading, setIsLoading] = useState(false);
  const [studentFilter, setStudentFilter] = useState<string>("all");
  const [coachFilter, setCoachFilter] = useState<string>("all");

  const coaches = initialProfiles.filter(p => p.role === "pro" || p.role === "admin");

  const filteredVods = initialVods.filter(vod => {
    if (studentFilter !== "all" && vod.studentId !== studentFilter) return false;
    if (coachFilter !== "all" && vod.coachId !== coachFilter) return false;
    return true;
  });

  const handleRoleChange = async (userId: string, newRole: "student" | "pro" | "admin") => {
    setIsLoading(true);
    const result = await updateRoleAction(userId, newRole);
    if (!result.success) {
             alert(`Error updating role: ${result.error}`);
    }
    setIsLoading(false);
  };

  const handleDeleteVod = async (vodId: string, videoUrl: string) => {
    if (!confirm("Warning: This will permanently delete the VOD and its file from the database. Proceed?")) return;
    
    setIsLoading(true);
    const result = await deleteVodAction(vodId, videoUrl);
    if (!result.success) {
      alert(`Error deleting VOD: ${result.error}`);
    }
    setIsLoading(false);
  };

  const handleAssignCoach = async (vodId: string, coachId: string) => {
    setIsLoading(true);
    const result = await assignCoachAction(vodId, coachId === "unassigned" ? null : coachId);
    if (!result.success) {
      alert(`Error assigning coach: ${result.error}`);
    }
    setIsLoading(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden min-h-[500px]">
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === "users" ? "border-b-2 border-primary text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          User Management ({initialProfiles.length})
        </button>
        <button
             onClick={() => setActiveTab("vods")}
             className={`flex-1 py-4 text-sm font-medium transition-colors ${
               activeTab === "vods" ? "border-b-2 border-primary text-foreground" : "text-muted-foreground hover:text-foreground"
             }`}
           >
             VOD Management ({initialVods.length})
        </button>
      </div>

      <div className="p-6">
        {activeTab === "users" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-background">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Current Role</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {initialProfiles.map((p) => (
                  <tr key={p.id} className="hover:bg-card-hover transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium">{p.username}</div>
                      <div className="text-xs text-muted-foreground">{p.id.split("-")[0]}...</div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        p.role === "admin" ? "bg-destructive/20 text-destructive" :
                        p.role === "pro" ? "bg-primary/20 text-primary" : "bg-secondary text-secondary-foreground"
                      }`}>
                        {p.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                       <select
                         disabled={isLoading}
                         onChange={(e) => handleRoleChange(p.id, e.target.value as any)}
                         value={p.role}
                         className="rounded border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary disabled:opacity-50"
                       >
                         <option value="student">Demote to Student</option>
                         <option value="pro">Promote to PRO</option>
                         <option value="admin">Make ADMIN</option>
                       </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "vods" && (
          <div>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold text-muted-foreground uppercase">Filter by Student</label>
                <select
                  value={studentFilter}
                  onChange={(e) => setStudentFilter(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="all">All Students</option>
                  {initialProfiles.map(p => (
                    <option key={p.id} value={p.id}>{p.username} ({p.email})</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold text-muted-foreground uppercase">Filter by Coach</label>
                <select
                  value={coachFilter}
                  onChange={(e) => setCoachFilter(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none"
                >
                  <option value="all">All Coaches / Unassigned</option>
                  {coaches.map(c => (
                    <option key={c.id} value={c.id}>{c.username} ({c.email})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVods.length === 0 ? (
                <div className="col-span-full py-10 text-center text-muted-foreground">
                  No VODs found matching these filters.
                </div>
              ) : (
                filteredVods.map((vod) => {
                  const student = initialProfiles.find(p => p.id === vod.studentId);
                  const coach = initialProfiles.find(p => p.id === vod.coachId);
                  
                  return (
                    <div key={vod.id} className="flex flex-col justify-between rounded-xl border border-destructive/30 bg-background p-4 relative group hover:border-destructive/60 transition-colors">
                      <div>
                          <h3 className="font-semibold text-sm">VOD: {vod.id.split("-")[0]}...</h3>
                          <p className="text-xs text-muted-foreground mt-2">
                            <span className="font-medium text-foreground">Author:</span> {student ? student.username : vod.studentId.split("-")[0]}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            <span className="font-medium text-foreground">Coach:</span> {coach ? coach.username : "Unassigned"}
                          </p>
                          <p className="inline-block mt-2 rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                            {vod.status}
                          </p>
                          <p className="text-xs font-bold text-foreground mt-2">Price: ${vod.price}</p>
                      </div>
                 
                 <div className="mt-4 pt-4 border-t border-white/10">
                   <label className="block text-[10px] font-semibold uppercase text-muted-foreground mb-1">Assign Coach</label>
                   <select
                     disabled={isLoading || vod.status === "COMPLETED"} // Lock if it's already done
                     value={vod.coachId || "unassigned"}
                     onChange={(e) => handleAssignCoach(vod.id, e.target.value)}
                     className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-xs outline-none focus:border-primary text-foreground mb-3 disabled:opacity-50"
                   >
                     <option value="unassigned">- Unassigned -</option>
                     {coaches.map(c => (
                       <option key={c.id} value={c.id}>{c.username} ({c.role})</option>
                     ))}
                   </select>
                   <button 
                     onClick={() => handleDeleteVod(vod.id, vod.videoUrl)}
                     disabled={isLoading}
                     className="w-full rounded-lg bg-destructive/10 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive hover:text-white transition-colors disabled:opacity-50"
                   >
                     DELETE VOD
                   </button>
                 </div>
               </div>
              );
            })
          )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
