import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/useAuth";
import { Button, Card, Input, Label, Section } from "../components/ui";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await api.post("/api/login", { email, password });
      localStorage.setItem("token", response.data.token);
      login(response.data.user);
      navigate("/admin/dashboard");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          (error.response
            ? "The email or password was not accepted."
            : "Unable to connect. Check your connection and try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section className="flex min-h-[calc(100svh-4rem)] items-center justify-center py-16">
      <Card interactive className="mx-auto w-full max-w-md p-6 sm:p-8">
        <p className="text-center text-caption text-text-secondary">Admin access</p>
        <h1 className="mt-2 text-center text-h2">Login</h1>
        <p className="mt-3 text-center text-small text-text-secondary">
          Sign in to manage your portfolio.
        </p>

        {errorMessage && (
          <p role="alert" className="mt-6 rounded-control border border-border-strong bg-background-raised p-3 text-small text-text-secondary">
            {errorMessage}
          </p>
        )}

        <form className="mt-7 space-y-5" onSubmit={handleLogin}>
          <div>
            <Label htmlFor="login-email" required>Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="login-password" required>Password</Label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-2 grid w-9 place-items-center rounded-control text-text-secondary hover:text-text-primary focus-visible:ring-2 focus-visible:ring-accent"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </div>
          </div>
          <Button type="submit" className="w-full" size="lg" loading={loading} disabled={loading}>
            {loading ? "Signing in" : errorMessage ? "Retry login" : "Login"}
          </Button>
        </form>
      </Card>
    </Section>
  );
}

export default Login;
