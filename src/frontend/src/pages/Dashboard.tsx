import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertCircle,
  BookOpen,
  CheckSquare,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import Header from "../components/Header";
import {
  useAllAttendance,
  useAllBatches,
  useAllLedgerEntries,
  useAllStudents,
  usePendingFeeStudents,
} from "../hooks/useQueries";
import { nsToDateStr, todayStr } from "../utils/time";

function KpiCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  subtitle?: string;
}) {
  return (
    <Card className="shadow-card">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`rounded-xl p-2.5 ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: students = [] } = useAllStudents();
  const { data: batches = [] } = useAllBatches();
  const { data: attendance = [] } = useAllAttendance();
  const { data: pendingFee = [] } = usePendingFeeStudents();
  const { data: ledger = [] } = useAllLedgerEntries();

  const todayAttendance = attendance.filter((a) => {
    const d = new Date(Number(a.date / 1_000_000n));
    return d.toISOString().slice(0, 10) === todayStr();
  });
  const presentToday = todayAttendance.filter(
    (a) => a.status === "present",
  ).length;

  const totalPendingFees = pendingFee.reduce(
    (sum, s) => sum + s.feesAmount,
    0n,
  );

  const totalIncome = ledger
    .filter((e) => e.category === "income")
    .reduce((sum, e) => sum + e.amount, 0n);
  const totalExpenses = ledger
    .filter((e) => e.category === "expense")
    .reduce((sum, e) => sum + e.amount, 0n);

  const recentStudents = [...students]
    .sort((a, b) => Number(b.joiningDate - a.joiningDate))
    .slice(0, 5);

  return (
    <div>
      <Header
        title="Dashboard"
        subtitle="Welcome back to English Vision Academy"
      />
      <div className="p-6 space-y-6">
        {/* KPI grid */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard
            title="Total Students"
            value={students.length}
            icon={Users}
            color="bg-blue-50 text-blue-600"
            subtitle="Enrolled"
          />
          <KpiCard
            title="Total Batches"
            value={batches.length}
            icon={BookOpen}
            color="bg-green-50 text-green-600"
            subtitle="Active batches"
          />
          <KpiCard
            title="Present Today"
            value={presentToday}
            icon={CheckSquare}
            color="bg-purple-50 text-purple-600"
            subtitle="Attendance today"
          />
          <KpiCard
            title="Pending Fees"
            value={pendingFee.length}
            icon={AlertCircle}
            color="bg-amber-50 text-amber-600"
            subtitle={`PKR ${totalPendingFees.toString()}`}
          />
        </div>

        {/* Income vs Expenses + Recent Students */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Finance summary */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Financial Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg p-2 bg-green-100">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Total Income
                    </p>
                    <p className="font-semibold text-green-700">
                      PKR {totalIncome.toString()}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-red-50">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg p-2 bg-red-100">
                    <TrendingDown className="h-4 w-4 text-red-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Total Expenses
                    </p>
                    <p className="font-semibold text-red-600">
                      PKR {totalExpenses.toString()}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                <div>
                  <p className="text-xs text-muted-foreground">Net Balance</p>
                  <p className="font-bold text-blue-700 text-lg">
                    PKR {(totalIncome - totalExpenses).toString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Students */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Students</CardTitle>
            </CardHeader>
            <CardContent>
              {recentStudents.length === 0 ? (
                <div
                  data-ocid="dashboard.students.empty_state"
                  className="text-center py-6 text-muted-foreground text-sm"
                >
                  No students yet
                </div>
              ) : (
                <ul className="space-y-3">
                  {recentStudents.map((s, i) => (
                    <li
                      key={s.principalId.toString()}
                      data-ocid={`dashboard.student.item.${i + 1}`}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {s.batchName} · {nsToDateStr(s.joiningDate)}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={
                          s.feeStatus === "paid" ? "default" : "destructive"
                        }
                        className="text-xs"
                      >
                        {s.feeStatus}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
