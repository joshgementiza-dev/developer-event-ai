import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAllUsers } from "@/lib/db/data";
import { formatDateShort } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserRoleSelect } from "@/components/admin/user-role-select";

export const metadata: Metadata = { title: "Users" };

const statusVariant: Record<string, string> = {
  approved: "bg-primary/15 text-primary border-primary/30",
  pending: "bg-[color:var(--chart-5)]/15 text-[color:var(--chart-5)] border-[color:var(--chart-5)]/30",
  rejected: "bg-destructive/10 text-destructive border-destructive/30",
  none: "bg-muted text-muted-foreground border-border",
};

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const users = await getAllUsers();
  const sorted = [...users].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Users</h1>
      <p className="mt-1 text-sm text-muted-foreground">{users.length} total accounts</p>

      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Organizer status</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.image} alt={user.name} />
                      <AvatarFallback className="text-[10px]">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-medium leading-tight">{user.name}</p>
                      <p className="font-mono-code text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <UserRoleSelect userId={user.id} role={user.role} disabled={user.id === session.user.id} />
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusVariant[user.organizerStatus]}>
                    {user.organizerStatus}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono-code text-xs text-muted-foreground">
                  {formatDateShort(user.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
