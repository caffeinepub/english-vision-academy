import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Globe, MapPin, Pencil, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AdminGuard from "../components/AdminGuard";
import Header from "../components/Header";
import { useAcademyInfo, useUpdateAcademyInfo } from "../hooks/useQueries";

export default function AcademyInfo() {
  const { data: info, isLoading } = useAcademyInfo();
  const updateInfo = useUpdateAcademyInfo();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ address: "", website: "", phone: "" });

  useEffect(() => {
    if (info)
      setForm({
        address: info.address,
        website: info.website,
        phone: info.phone,
      });
  }, [info]);

  const handleSave = () => {
    updateInfo.mutate(form, {
      onSuccess: () => {
        toast.success("Academy info updated!");
        setEditing(false);
      },
      onError: () => toast.error("Failed to update"),
    });
  };

  return (
    <AdminGuard>
      <div>
        <Header
          title="Academy Info"
          subtitle="English Vision Academy details"
        />
        <div className="p-6">
          <Card className="shadow-card max-w-xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" /> Academy
                Information
              </CardTitle>
              {!editing && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(true)}
                  data-ocid="academy.edit.button"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" /> Edit
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-5">
              {isLoading ? (
                <div
                  data-ocid="academy.loading_state"
                  className="py-4 text-muted-foreground text-sm"
                >
                  Loading...
                </div>
              ) : editing ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" /> Address
                    </Label>
                    <Input
                      data-ocid="academy.address.input"
                      value={form.address}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, address: e.target.value }))
                      }
                      placeholder="Academy address"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5" /> Website
                    </Label>
                    <Input
                      data-ocid="academy.website.input"
                      value={form.website}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, website: e.target.value }))
                      }
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" /> Phone
                    </Label>
                    <Input
                      data-ocid="academy.phone.input"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      placeholder="+92 300 0000000"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      data-ocid="academy.save.button"
                      onClick={handleSave}
                      disabled={updateInfo.isPending}
                    >
                      {updateInfo.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button
                      variant="outline"
                      data-ocid="academy.cancel.button"
                      onClick={() => setEditing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : info ? (
                <div className="space-y-4">
                  <InfoRow
                    icon={MapPin}
                    label="Address"
                    value={info.address || "Not set"}
                  />
                  <InfoRow
                    icon={Globe}
                    label="Website"
                    value={info.website || "Not set"}
                    isLink
                  />
                  <InfoRow
                    icon={Phone}
                    label="Phone"
                    value={info.phone || "Not set"}
                  />
                </div>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-sm text-muted-foreground mb-3">
                    No academy info saved yet.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => setEditing(true)}
                    data-ocid="academy.setup.button"
                  >
                    Set Up Info
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminGuard>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  isLink,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  isLink?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 rounded-lg p-2 bg-primary/10">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        {isLink && value !== "Not set" ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm font-medium">{value}</p>
        )}
      </div>
    </div>
  );
}
