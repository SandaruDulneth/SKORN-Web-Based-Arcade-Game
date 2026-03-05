import AuthForm from "@/components/ui/AuthForm";
import AuthModalShell from "@/components/ui/AuthModalShell";

export default function SignInPage() {
  return (
    <AuthModalShell>
      <AuthForm mode="signin" />
    </AuthModalShell>
  );
}
