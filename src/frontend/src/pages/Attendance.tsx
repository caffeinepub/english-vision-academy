import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Header from "../components/Header";
import {
  useAllAttendance,
  useAllBatches,
  useAllStudents,
  useRecordAttendance,
} from "../hooks/useQueries";
import { nowNs, nsToDateStr } from "../utils/time";

export default function Attendance() {
  const { data: students = [] } = useAllStudents();
  const { data: batches = [] } = useAllBatches();
  const { data: attendance = [] } = useAllAttendance();
  const recordAttendance = useRecordAttendance();
  const [selectedBatch, setSelectedBatch] = useState<string>("all");
  const [marking, setMarking] = useState<Record<string, string>>({});

  const todayStr = new Date().toISOString().slice(0, 10);

  const filteredStudents =
    selectedBatch === "all"
      ? students
      : students.filter((s) => s.batchName === selectedBatch);

  const todayAttendanceMap = new Map(
    attendance
      .filter(
        (a) =>
          new Date(Number(a.date / 1_000_000n)).toISOString().slice(0, 10) ===
          todayStr,
      )
      .map((a) => [a.studentId.toString(), a.status]),
  );

  const markAttendance = (
    studentId: string,
    status: string,
    principalId: any,
  ) => {
    setMarking((p) => ({ ...p, [studentId]: status }));
    recordAttendance.mutate(
      {
        studentId: principalId,
        status,
        date: nowNs(),
        notificationSent: status === "absent",
      },
      {
        onSuccess: () => toast.success(`Marked ${status}`),
        onError: () => {
          toast.error("Failed to record");
          setMarking((p) => {
            const n = { ...p };
            delete n[studentId];
            return n;
          });
        },
      },
    );
  };

  const absentToday = attendance.filter((a) => {
    const d = new Date(Number(a.date / 1_000_000n)).toISOString().slice(0, 10);
    return d === todayStr && a.status === "absent";
  });

  return (
    <div>
      <Header title="Attendance" subtitle={`Mark attendance for ${todayStr}`} />
      <div className="p-6 space-y-4">
        {/* Absent Alerts */}
        {absentToday.length > 0 && (
          <Card className="border-amber-200 bg-amber-50 shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-amber-700">
                <AlertTriangle className="h-4 w-4" /> Absent Alerts Today (
                {absentToday.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {absentToday.map((a) => {
                  const stu = students.find(
                    (s) => s.principalId.toString() === a.studentId.toString(),
                  );
                  return (
                    <Badge
                      key={a.studentId.toString()}
                      variant="destructive"
                      className="gap-1"
                    >
                      <AlertTriangle className="h-3 w-3" />
                      {stu?.name ?? "Unknown"} — Absent
                    </Badge>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filter */}
        <div className="flex items-center gap-3">
          <Select value={selectedBatch} onValueChange={setSelectedBatch}>
            <SelectTrigger className="w-48" data-ocid="attendance.batch.select">
              <SelectValue placeholder="Filter by batch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Batches</SelectItem>
              {batches.map((b) => (
                <SelectItem key={b.name} value={b.name}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Attendance Table */}
        <Card className="shadow-card">
          <CardContent className="p-0">
            {filteredStudents.length === 0 ? (
              <div
                data-ocid="attendance.empty_state"
                className="py-8 text-center text-muted-foreground text-sm"
              >
                No students found.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Today's Status</TableHead>
                    <TableHead>Mark</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((s, i) => {
                    const id = s.principalId.toString();
                    const currentStatus =
                      marking[id] ?? todayAttendanceMap.get(id);
                    return (
                      <TableRow key={id} data-ocid={`attendance.item.${i + 1}`}>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell>{s.batchName}</TableCell>
                        <TableCell>
                          {currentStatus ? (
                            <Badge
                              variant={
                                currentStatus === "present"
                                  ? "default"
                                  : "destructive"
                              }
                            >
                              {currentStatus === "absent" && (
                                <AlertTriangle className="h-3 w-3 mr-1" />
                              )}
                              {currentStatus}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Not marked
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              data-ocid={`attendance.present.button.${i + 1}`}
                              className="h-7 px-2 text-green-600 border-green-200 hover:bg-green-50"
                              onClick={() =>
                                markAttendance(id, "present", s.principalId)
                              }
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1" />{" "}
                              Present
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              data-ocid={`attendance.absent.button.${i + 1}`}
                              className="h-7 px-2 text-red-500 border-red-200 hover:bg-red-50"
                              onClick={() =>
                                markAttendance(id, "absent", s.principalId)
                              }
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" /> Absent
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* History */}
        <Card className="shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Attendance History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {attendance.length === 0 ? (
              <div className="py-4 text-center text-muted-foreground text-sm">
                No records yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...attendance]
                    .sort((a, b) => Number(b.date - a.date))
                    .slice(0, 20)
                    .map((a, i) => {
                      const stu = students.find(
                        (s) =>
                          s.principalId.toString() === a.studentId.toString(),
                      );
                      return (
                        <TableRow
                          key={`${a.studentId}-${a.date}`}
                          data-ocid={`attendance.history.item.${i + 1}`}
                        >
                          <TableCell>{stu?.name ?? "Unknown"}</TableCell>
                          <TableCell>{nsToDateStr(a.date)}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                a.status === "present"
                                  ? "default"
                                  : "destructive"
                              }
                            >
                              {a.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
