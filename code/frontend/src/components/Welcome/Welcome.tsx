import { NavLink } from "react-router";
import { Button } from "../ui/button";

function Welcome() {
  return (
    <>
      <Button asChild variant="ghost">
        <NavLink to="/login">
          Login
        </NavLink>
      </Button>

      <Button asChild variant="ghost">
        <NavLink to="/register">
          Register
        </NavLink>
      </Button>
    </>
  );
}

export default Welcome;