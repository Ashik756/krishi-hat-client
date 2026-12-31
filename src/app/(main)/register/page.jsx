"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FcGoogle } from "react-icons/fc";
import { authClient } from "@/lib/auth-client";
import { DISTRICTS } from "@/constants/districts";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const INITIAL = {
  name: "",
  email: "",
  password: "",
  phone: "",
  district: "",
  role: "user",
  farmName: "",
};

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Full name is required";
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = "Enter a valid email";
  if (form.password.length < 6) errors.password = "Password must be at least 6 characters";
  else if (!/[A-Z]/.test(form.password)) errors.password = "Include at least one uppercase letter";
  else if (!/[a-z]/.test(form.password)) errors.password = "Include at least one lowercase letter";
  if (!form.phone.trim()) errors.phone = "Phone number is required";
  if (!form.district) errors.district = "Select your district";
  if (form.role === "operator" && !form.farmName.trim()) {
    errors.farmName = "Farm / Group name is required for operators";
  }
  return errors;
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-destructive">{message}</p>;
}

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPending && session) router.replace("/dashboard");
  }, [isPending, session, router]);

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleGoogle() {
    const callbackURL = `${window.location.origin}/dashboard`;
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL });
    if (error) toast.error(error.message || "Google login failed");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      phone: form.phone.trim(),
      district: form.district,
      role: form.role,
      farmName: form.role === "operator" ? form.farmName.trim() : undefined,
    });
    setLoading(false);

    if (error) {
      toast.error(error.message || "Registration failed");
      return;
    }
    toast.success("Account created successfully");
    router.replace("/dashboard");
  }

  return (
    <div className="flex items-center justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <p className="text-sm text-muted-foreground">
              Join as a buyer or register your farm group to sell harvests.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={form.name} onChange={update("name")} placeholder="e.g. Rahim Uddin" />
                  <FieldError message={errors.name} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" />
                  <FieldError message={errors.email} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={form.phone} onChange={update("phone")} placeholder="01XXXXXXXXX" />
                  <FieldError message={errors.phone} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={update("password")}
                    placeholder="Min. 6 chars, Aa + lowercase"
                  />
                  <FieldError message={errors.password} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="district">District</Label>
                  <Select
                    id="district"
                    value={form.district}
                    onValueChange={(value) => setForm((prev) => ({ ...prev, district: value }))}
                    options={DISTRICTS}
                    placeholder="Select district"
                  />
                  <FieldError message={errors.district} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Account Type</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={form.role === "user" ? "default" : "outline"}
                    onClick={() => setForm((prev) => ({ ...prev, role: "user" }))}
                  >
                    User (Buyer)
                  </Button>
                  <Button
                    type="button"
                    variant={form.role === "operator" ? "default" : "outline"}
                    onClick={() => setForm((prev) => ({ ...prev, role: "operator" }))}
                  >
                    Operator (Farmer group)
                  </Button>
                </div>
              </div>

              {form.role === "operator" && (
                <div className="space-y-1.5">
                  <Label htmlFor="farmName">Farm / Group Name</Label>
                  <Input
                    id="farmName"
                    value={form.farmName}
                    onChange={update("farmName")}
                    placeholder="e.g. Barind Mango Growers"
                  />
                  <FieldError message={errors.farmName} />
                  <p className="text-xs text-muted-foreground">
                    Operator accounts need admin verification before posting batches.
                  </p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account..." : "Register"}
              </Button>
            </form>

            <div className="my-4 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>

            <Button type="button" variant="outline" className="w-full" onClick={handleGoogle}>
              <FcGoogle className="h-5 w-5" />
              Continue with Google
            </Button>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
