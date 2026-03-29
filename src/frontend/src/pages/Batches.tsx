import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Batch } from "../backend.d";
import AdminGuard from "../components/AdminGuard";
import Header from "../components/Header";
import {
  useAllBatches,
  useAllStudents,
  useUpdateBatch,
} from "../hooks/useQueries";
import { nowNs, nsToDateStr } from "../utils/time";

export default function Batches() {
  const { data: batches = [], isLoading } = useAllBatches();
  const { data: students = [] } = useAllStudents();
  const updateBatch = useUpdateBatch();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const studentCountForBatch = (batchName: string) =>
    students.filter((s) => s.batchName === batchName).length;

  const handleCreate = () => {
    if (!name.trim()) {
      toast.error("Batch name required");
      return;
    }
    const batch: Batch = {
      name: name.trim(),
      students: [],
      createdDate: nowNs(),
    };
    updateBatch.mutate(batch, {
      onSuccess: () => {
        toast.success("Batch created!");
        setOpen(false);
        setName("");
      },
      onError: () => toast.error("Failed to create batch"),
    });
  };

  return (
    <AdminGuard>
      <div>
        <Header title="Batches" subtitle="Manage class batches" />
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              {batches.length} batches total
            </p>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" data-ocid="batch.add.open_modal_button">
                  <Plus className="h-4 w-4 mr-1" /> New Batch
                </Button>
              </DialogTrigger>
              <DialogContent data-ocid="batch.add.dialog">
                <DialogHeader>
                  <DialogTitle>Create New Batch</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Batch Name</Label>
                    <Input
                      data-ocid="batch.name.input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Morning Batch A"
                    />
                  </div>
                  <Button
                    data-ocid="batch.create.button"
                    className="w-full"
                    onClick={handleCreate}
                    disabled={updateBatch.isPending}
                  >
                    {updateBatch.isPending ? "Creating..." : "Create Batch"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div
              data-ocid="batches.loading_state"
              className="py-8 text-center text-muted-foreground text-sm"
            >
              Loading...
            </div>
          ) : batches.length === 0 ? (
            <div
              data-ocid="batches.empty_state"
              className="py-8 text-center text-muted-foreground text-sm"
            >
              No batches yet. Create one above.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((b, i) => (
                <Card
                  key={b.name}
                  data-ocid={`batches.item.${i + 1}`}
                  className="shadow-card"
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      {b.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Created: {nsToDateStr(b.createdDate)}
                    </p>
                    <p className="text-sm font-semibold mt-1">
                      {studentCountForBatch(b.name)} students
                    </p>
                    <div className="mt-3">
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        Students in batch:
                      </p>
                      {students
                        .filter((s) => s.batchName === b.name)
                        .slice(0, 4)
                        .map((s) => (
                          <span
                            key={s.principalId.toString()}
                            className="inline-block bg-secondary text-xs rounded px-2 py-0.5 mr-1 mb-1"
                          >
                            {s.name}
                          </span>
                        ))}
                      {studentCountForBatch(b.name) > 4 && (
                        <span className="text-xs text-muted-foreground">
                          +{studentCountForBatch(b.name) - 4} more
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminGuard>
  );
}
