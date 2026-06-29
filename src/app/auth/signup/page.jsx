import { Suspense } from "react";
import AuthForm from "@/components/ui/AuthForm";
import AuthModalShell from "@/components/ui/AuthModalShell";

export default function SignUpPage() {
  return (
    <AuthModalShell>
      <Suspense fallback={null}>
        <AuthForm mode="signup" />
      </Suspense>
    </AuthModalShell>
  );
}
