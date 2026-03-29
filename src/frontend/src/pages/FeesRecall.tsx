import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle } from "lucide-react";
import AdminGuard from "../components/AdminGuard";
import Header from "../components/Header";
import { usePendingFeeStudents } from "../hooks/useQueries";
import { nsToDateStr } from "../utils/time";

function feeStatusVariant(status: string) {
  if (status === "pending") return "secondary";
  return "destructive";
}

export default function FeesRecall() {
  const { data: students = [], isLoading } = usePendingFeeStudents();

  const totalPending = students.reduce((sum, s) => sum + s.feesAmount, 0n);

  return (
    <AdminGuard>
      <div>
        <Header title="Fees Recall" subtitle="Students with outstanding fees" />
        <div className="p-6 space-y-4">
          {/* Summary card */}
          <Card className="shadow-card border-amber-200 bg-amber-50">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl p-2.5 bg-amber-100">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-amber-700 font-medium">
                    Total Pending Fees
                  </p>
                  <p className="text-2xl font-bold text-amber-800">
                    PKR {totalPending.toString()}
                  </p>
                  <p className="text-xs text-amber-600">
                    {students.length} students with outstanding fees
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Students with Pending / Overdue Fees
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div
                  data-ocid="fees.loading_state"
                  className="py-8 text-center text-muted-foreground text-sm"
                >
                  Loading...
                </div>
              ) : students.length === 0 ? (
                <div
                  data-ocid="fees.empty_state"
                  className="py-8 text-center text-muted-foreground text-sm"
                >
                  🎉 All fees are up to date!
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Batch</TableHead>
                      <TableHead>Joining Date</TableHead>
                      <TableHead>Fees Due</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((s, i) => (
                      <TableRow
                        key={s.principalId.toString()}
                        data-ocid={`fees.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell>{s.batchName}</TableCell>
                        <TableCell>{nsToDateStr(s.joiningDate)}</TableCell>
                        <TableCell className="font-semibold">
                          PKR {s.feesAmount.toString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant={feeStatusVariant(s.feeStatus)}>
                            {s.feeStatus}
                          </Badge>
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
