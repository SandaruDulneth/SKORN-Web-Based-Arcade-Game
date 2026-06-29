import { Suspense } from "react";
import AuthForm from "@/components/ui/AuthForm";
import AuthModalShell from "@/components/ui/AuthModalShell";

export default function SignInPage() {
  return (
    <AuthModalShell>
      <Suspense fallback={null}>
        <AuthForm mode="signin" />
      </Suspense>
    </AuthModalShell>
  );
}
