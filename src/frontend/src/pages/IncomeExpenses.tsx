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
import { Plus, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import AdminGuard from "../components/AdminGuard";
import Header from "../components/Header";
import { useAddLedgerEntry, useAllLedgerEntries } from "../hooks/useQueries";
import { dateToNs, nsToDateStr } from "../utils/time";

export default function IncomeExpenses() {
  const { data: entries = [], isLoading } = useAllLedgerEntries();
  const addEntry = useAddLedgerEntry();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    date: "",
    category: "income",
    amount: "",
    description: "",
  });

  const totalIncome = entries
    .filter((e) => e.category === "income")
    .reduce((s, e) => s + e.amount, 0n);
  const totalExpenses = entries
    .filter((e) => e.category === "expense")
    .reduce((s, e) => s + e.amount, 0n);
  const net = totalIncome - totalExpenses;

  const handleAdd = () => {
    if (!form.date || !form.amount) {
      toast.error("Fill all required fields");
      return;
    }
    addEntry.mutate(
      {
        date: dateToNs(new Date(form.date)),
        category: form.category,
        amount: BigInt(form.amount),
        description: form.description,
      },
      {
        onSuccess: () => {
          toast.success("Entry added!");
          setOpen(false);
          setForm({
            date: "",
            category: "income",
            amount: "",
            description: "",
          });
        },
        onError: () => toast.error("Failed to add entry"),
      },
    );
  };

  return (
    <AdminGuard>
      <div>
        <Header title="Income / Expenses" subtitle="Financial ledger" />
        <div className="p-6 space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="shadow-card bg-green-50 border-green-200">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="rounded-lg p-2 bg-green-100">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-green-700">Total Income</p>
                  <p className="font-bold text-green-800">
                    PKR {totalIncome.toString()}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-card bg-red-50 border-red-200">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="rounded-lg p-2 bg-red-100">
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </div>
                <div>
                  <p className="text-xs text-red-700">Total Expenses</p>
                  <p className="font-bold text-red-700">
                    PKR {totalExpenses.toString()}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card
              className={`shadow-card ${net >= 0n ? "bg-blue-50 border-blue-200" : "bg-amber-50 border-amber-200"}`}
            >
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">Net Balance</p>
                <p
                  className={`font-bold text-lg ${net >= 0n ? "text-blue-700" : "text-red-600"}`}
                >
                  PKR {net.toString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Ledger */}
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Ledger Entries</CardTitle>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-ocid="ledger.add.open_modal_button">
                    <Plus className="h-4 w-4 mr-1" /> Add Entry
                  </Button>
                </DialogTrigger>
                <DialogContent data-ocid="ledger.add.dialog">
                  <DialogHeader>
                    <DialogTitle>Add Ledger Entry</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Date</Label>
                      <Input
                        data-ocid="ledger.date.input"
                        type="date"
                        value={form.date}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, date: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Category</Label>
                      <Select
                        value={form.category}
                        onValueChange={(v) =>
                          setForm((p) => ({ ...p, category: v }))
                        }
                      >
                        <SelectTrigger data-ocid="ledger.category.select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="income">Income</SelectItem>
                          <SelectItem value="expense">Expense</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Amount (PKR)</Label>
                      <Input
                        data-ocid="ledger.amount.input"
                        type="number"
                        value={form.amount}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, amount: e.target.value }))
                        }
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Description</Label>
                      <Input
                        data-ocid="ledger.description.input"
                        value={form.description}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Brief description"
                      />
                    </div>
                    <Button
                      data-ocid="ledger.add.button"
                      className="w-full"
                      onClick={handleAdd}
                      disabled={addEntry.isPending}
                    >
                      {addEntry.isPending ? "Adding..." : "Add Entry"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div
                  data-ocid="ledger.loading_state"
                  className="py-8 text-center text-muted-foreground text-sm"
                >
                  Loading...
                </div>
              ) : entries.length === 0 ? (
                <div
                  data-ocid="ledger.empty_state"
                  className="py-8 text-center text-muted-foreground text-sm"
                >
                  No entries yet.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...entries]
                      .sort((a, b) => Number(b.date - a.date))
                      .map((e, i) => (
                        <TableRow
                          key={e.id.toString()}
                          data-ocid={`ledger.item.${i + 1}`}
                        >
                          <TableCell>{nsToDateStr(e.date)}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                e.category === "income"
                                  ? "default"
                                  : "destructive"
                              }
                            >
                              {e.category === "income" ? (
                                <TrendingUp className="h-3 w-3 mr-1" />
                              ) : (
                                <TrendingDown className="h-3 w-3 mr-1" />
                              )}
                              {e.category}
                            </Badge>
                          </TableCell>
                          <TableCell>{e.description}</TableCell>
                          <TableCell
                            className={`font-semibold ${e.category === "income" ? "text-green-600" : "text-red-500"}`}
                          >
                            {e.category === "income" ? "+" : "-"}PKR{" "}
                            {e.amount.toString()}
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
