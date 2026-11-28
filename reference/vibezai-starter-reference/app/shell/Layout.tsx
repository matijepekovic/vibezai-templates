import { useEffect } from "react";
import { Link, Outlet } from "react-router";
import { useSignedIn } from "../../auth/client";
import type { ClientFeature } from "../../shared/client/feature";
import { Button } from "../../shared/ui/Button";
import { APP_NAME } from "../app-name";

interface LayoutProps {
  features: readonly ClientFeature[];
}

/** The page shell around every screen: navigation, who is signed in, content area and footer. */
export function Layout({ features }: LayoutProps) {
  const { user, signOut } = useSignedIn();

  useEffect(() => {
    document.title = APP_NAME;
  }, []);

  return (
    <>
      <nav className="site-nav">
        <Link className="brand" to="/">
          {APP_NAME}
        </Link>
        {features.map((feature) => (
          <Link key={feature.name} to={feature.path}>
            {feature.title}
          </Link>
        ))}
        <span className="account">
          {user.name}
          <Button onClick={signOut}>Sign out</Button>
        </span>
      </nav>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">{APP_NAME}</footer>
    </>
  );
}
