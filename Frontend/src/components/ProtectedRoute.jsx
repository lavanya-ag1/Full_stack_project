import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const backendUrl = (import.meta.env.BACKEND || "http://localhost:5000").replace(/\/$/, "");

  useEffect(() => {
    let isMounted = true;

    const verifyAuth = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/user/me`, {
          method: "GET",
          credentials: "include", // Send HTTP-only JWT cookie
        });

        if (isMounted) {
          setIsAuthenticated(res.ok);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        if (isMounted) {
          setIsAuthenticated(false);
        }
      } finally {
        if (isMounted) {
          setIsChecking(false);
        }
      }
    };

    verifyAuth();

    return () => {
      isMounted = false;
    };
  }, [backendUrl]);

  if (isChecking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f8fafc",
          color: "#233c3a",
          fontFamily: "inherit",
          fontSize: "15px",
          fontWeight: 500,
        }}
      >
        Checking authentication...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
