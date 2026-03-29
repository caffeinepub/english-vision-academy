import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Header from "../components/Header";
import {
  useAllContactMessages,
  useIsAdmin,
  useSubmitContactMessage,
} from "../hooks/useQueries";
import { nsToDateStr } from "../utils/time";

export default function ChatUs() {
  const { data: messages = [] } = useAllContactMessages();
  const { data: isAdmin } = useIsAdmin();
  const submitMessage = useSubmitContactMessage();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill all fields");
      return;
    }
    submitMessage.mutate(form, {
      onSuccess: () => {
        toast.success("Message sent!");
        setSubmitted(true);
        setForm({ name: "", email: "", message: "" });
      },
      onError: () => toast.error("Failed to send message"),
    });
  };

  return (
    <div>
      <Header
        title="Chat Us"
        subtitle="Get in touch with English Vision Academy"
      />
      <div className="p-6 space-y-6">
        {/* Contact form */}
        {!submitted ? (
          <Card className="shadow-card max-w-lg">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" /> Send us a
                Message
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Your Name</Label>
                <Input
                  data-ocid="chat.name.input"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  data-ocid="chat.email.input"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Message</Label>
                <Textarea
                  data-ocid="chat.message.textarea"
                  value={form.message}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, message: e.target.value }))
                  }
                  placeholder="How can we help you?"
                  rows={4}
                />
              </div>
              <Button
                data-ocid="chat.submit.button"
                className="w-full"
                onClick={handleSubmit}
                disabled={submitMessage.isPending}
              >
                {submitMessage.isPending ? "Sending..." : "Send Message"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-card max-w-lg" data-ocid="chat.success_state">
            <CardContent className="py-10 text-center space-y-3">
              <MessageSquare className="h-12 w-12 text-green-500 mx-auto" />
              <h3 className="font-semibold text-lg">Message Sent!</h3>
              <p className="text-sm text-muted-foreground">
                We'll get back to you shortly.
              </p>
              <Button
                variant="outline"
                onClick={() => setSubmitted(false)}
                data-ocid="chat.send_another.button"
              >
                Send Another
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Admin view */}
        {isAdmin && messages.length > 0 && (
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-base">
                Received Messages ({messages.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...messages]
                    .sort((a, b) => Number(b.submittedAt - a.submittedAt))
                    .map((m, i) => (
                      <TableRow
                        key={m.id.toString()}
                        data-ocid={`chat.message.item.${i + 1}`}
                      >
                        <TableCell className="font-medium">{m.name}</TableCell>
                        <TableCell>{m.email}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {m.message}
                        </TableCell>
                        <TableCell>{nsToDateStr(m.submittedAt)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
