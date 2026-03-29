import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Student } from "../backend.d";
import AdminGuard from "../components/AdminGuard";
import Header from "../components/Header";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllBatches,
  useAllStudents,
  useUpdateStudent,
} from "../hooks/useQueries";
import { dateToNs, nsToDateStr } from "../utils/time";

function feeStatusColor(status: string) {
  if (status === "paid") return "default";
  if (status === "pending") return "secondary";
  return "destructive";
}

interface StudentFormData {
  name: string;
  batchName: string;
  joiningDate: string;
  feesAmount: string;
  feeStatus: string;
}

function StudentForm({
  onSave,
  initial,
  batches,
}: {
  onSave: (data: StudentFormData) => void;
  initial?: StudentFormData;
  batches: string[];
}) {
  const [form, setForm] = useState<StudentFormData>(
    initial ?? {
      name: "",
      batchName: "",
      joiningDate: "",
      feesAmount: "",
      feeStatus: "pending",
    },
  );

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label>Student Name</Label>
        <Input
          data-ocid="student.name.input"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          placeholder="Full name"
        />
      </div>
      <div className="space-y-1.5">
        <Label>Batch</Label>
        <Select
          value={form.batchName}
          onValueChange={(v) => setForm((p) => ({ ...p, batchName: v }))}
        >
          <SelectTrigger data-ocid="student.batch.select">
            <SelectValue placeholder="Select batch" />
          </SelectTrigger>
          <SelectContent>
            {batches.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Joining Date</Label>
        <Input
          data-ocid="student.joining_date.input"
          type="date"
          value={form.joiningDate}
          onChange={(e) =>
            setForm((p) => ({ ...p, joiningDate: e.target.value }))
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label>Fees Amount (PKR)</Label>
        <Input
          data-ocid="student.fees.input"
          type="number"
          value={form.feesAmount}
          onChange={(e) =>
            setForm((p) => ({ ...p, feesAmount: e.target.value }))
          }
          placeholder="0"
        />
      </div>
      <div className="space-y-1.5">
        <Label>Fee Status</Label>
        <Select
          value={form.feeStatus}
          onValueChange={(v) => setForm((p) => ({ ...p, feeStatus: v }))}
        >
          <SelectTrigger data-ocid="student.fee_status.select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button
        data-ocid="student.save.button"
        className="w-full"
        onClick={() => onSave(form)}
      >
        Save Student
      </Button>
    </div>
  );
}

export default function Students() {
  const { data: students = [], isLoading } = useAllStudents();
  const { data: batches = [] } = useAllBatches();
  const updateStudent = useUpdateStudent();
  const { identity } = useInternetIdentity();
  const [addOpen, setAddOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Student | null>(null);

  const batchNames = batches.map((b) => b.name);

  const handleAdd = (form: StudentFormData) => {
    if (!identity || !form.name || !form.batchName || !form.joiningDate) {
      toast.error("Please fill all fields");
      return;
    }
    const student: Student = {
      name: form.name,
      batchName: form.batchName,
      joiningDate: dateToNs(new Date(form.joiningDate)),
      feesAmount: BigInt(form.feesAmount || "0"),
      feeStatus: form.feeStatus,
      principalId: identity.getPrincipal(),
    };
    updateStudent.mutate(student, {
      onSuccess: () => {
        toast.success("Student added!");
        setAddOpen(false);
      },
      onError: () => toast.error("Failed to add student"),
    });
  };

  const handleEdit = (form: StudentFormData) => {
    if (!editStudent) return;
    const student: Student = {
      ...editStudent,
      name: form.name,
      batchName: form.batchName,
      joiningDate: dateToNs(new Date(form.joiningDate)),
      feesAmount: BigInt(form.feesAmount || "0"),
      feeStatus: form.feeStatus,
    };
    updateStudent.mutate(student, {
      onSuccess: () => {
        toast.success("Student updated!");
        setEditStudent(null);
      },
      onError: () => toast.error("Failed to update student"),
    });
  };

  return (
    <AdminGuard>
      <div>
        <Header title="Students" subtitle="Manage enrolled students" />
        <div className="p-6">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">
                All Students ({students.length})
              </CardTitle>
              <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-ocid="student.add.open_modal_button">
                    <Plus className="h-4 w-4 mr-1" /> Add Student
                  </Button>
                </DialogTrigger>
                <DialogContent data-ocid="student.add.dialog">
                  <DialogHeader>
                    <DialogTitle>Add New Student</DialogTitle>
                  </DialogHeader>
                  <StudentForm onSave={handleAdd} batches={batchNames} />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div
                  data-ocid="students.loading_state"
                  className="py-8 text-center text-muted-foreground text-sm"
                >
                  Loading students...
                </div>
              ) : students.length === 0 ? (
                <div
                  data-ocid="students.empty_state"
                  className="py-8 text-center text-muted-foreground text-sm"
                >
                  No students enrolled yet.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead>Joining Date</TableHead>
                      <TableHead>Fees</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((s, i) => (
                      <TableRow
                        key={s.principalId.toString()}
                        data-ocid={`students.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell>{s.batchName}</TableCell>
                        <TableCell>{nsToDateStr(s.joiningDate)}</TableCell>
                        <TableCell>PKR {s.feesAmount.toString()}</TableCell>
                        <TableCell>
                          <Badge variant={feeStatusColor(s.feeStatus)}>
                            {s.feeStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Dialog
                            open={editStudent?.principalId === s.principalId}
                            onOpenChange={(open) =>
                              !open && setEditStudent(null)
                            }
                          >
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                data-ocid={`students.edit.button.${i + 1}`}
                                onClick={() => setEditStudent(s)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent data-ocid="student.edit.dialog">
                              <DialogHeader>
                                <DialogTitle>Edit Student</DialogTitle>
                              </DialogHeader>
                              <StudentForm
                                onSave={handleEdit}
                                batches={batchNames}
                                initial={{
                                  name: s.name,
                                  batchName: s.batchName,
                                  joiningDate: new Date(
                                    Number(s.joiningDate / 1_000_000n),
                                  )
                                    .toISOString()
                                    .slice(0, 10),
                                  feesAmount: s.feesAmount.toString(),
                                  feeStatus: s.feeStatus,
                                }}
                              />
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminGuard>
  );
}
