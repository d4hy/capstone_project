import { useAuth } from "@/components/Authentication/Auth";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";

function Login() {
  const { setAuthenticated } = useAuth();
  const navigate = useNavigate();

  async function handleLogin() {

    /**
     * TODO:
     * 1. Get username and password.
     * 2. Validate credentials.
     * 3. Authenticate the user.
     */

    // Temporary login simulation
    setAuthenticated(true);

    navigate("/");
  }

  return (
    <Button asChild variant="ghost">
      <button onClick={handleLogin}>
        Log in
      </button>
    </Button>
  );
}

export default Login;