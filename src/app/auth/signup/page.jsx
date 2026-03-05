import AuthForm from "@/components/ui/AuthForm";
import AuthModalShell from "@/components/ui/AuthModalShell";

export default function SignUpPage() {
  return (
    <AuthModalShell>
      <AuthForm mode="signup" />
    </AuthModalShell>
  );
}
