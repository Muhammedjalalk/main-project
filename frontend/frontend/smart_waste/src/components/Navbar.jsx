import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Navbar, Nav, Container, Button } from "react-bootstrap";

export default function NavbarTop() {
  const navigate = useNavigate();
  const location = useLocation();

  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");

  // ✅ Hide navbar on login/register/forgot-password pages
  if (
    ["/login", "/register", "/forgot-password", "/"].includes(location.pathname)
  ) {
    return null;
  }

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ✅ Define navigation links based on role
  const navLinks =
    role === "user"
      ? [
          { label: "Dashboard", path: "/user/dashboard" },
          { label: "Pickups", path: "/user/pickups" },
          { label: "Complaints", path: "/user/complaints" },
          { label: "Rewards", path: "/user/rewards" },
          { label: "Notifications", path: "/user/notifications" },
        ]
      : role === "picker"
      ? [
          { label: "Dashboard", path: "/picker/dashboard" },
          { label: "Pickups", path: "/picker/pickups" },
          { label: "Complaints", path: "/picker/complaints" },
          { label: "Rewards", path: "/picker/rewards" },
          { label: "Notifications", path: "/picker/notifications" },
        ]
      : [];

  return (
    <Navbar
      expand="lg"
      style={{
        background: "linear-gradient(90deg, #2e7d32, #66bb6a)",
      }}
      variant="dark"
      className="shadow-sm py-3"
    >
      <Container fluid>
        <Navbar.Brand
          onClick={() => navigate("/")}
          style={{ cursor: "pointer", fontWeight: "600" }}
        >
          🌿 Smart Waste Management
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="navbarScroll" />
        <Navbar.Collapse id="navbarScroll">
          <Nav className="me-auto my-2 my-lg-0" navbarScroll>
            {navLinks.map((link) => (
              <Nav.Link
                key={link.path}
                onClick={() => navigate(link.path)}
                active={location.pathname === link.path}
                style={{
                  fontWeight: location.pathname === link.path ? "600" : "400",
                }}
              >
                {link.label}
              </Nav.Link>
            ))}
          </Nav>

          <div className="d-flex align-items-center">
            {username && (
              <span className="text-light me-3">
                👋 <strong>{username}</strong> ({role})
              </span>
            )}
            <Button
              variant="light"
              size="sm"
              onClick={handleLogout}
              className="fw-bold px-3"
            >
              Logout
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
