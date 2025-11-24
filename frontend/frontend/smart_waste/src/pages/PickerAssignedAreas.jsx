import React, { useEffect, useState } from "react";
import { Table, Button, Container } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api"; // ✅ Use existing API instance

export default function PickerAssignedAreas() {
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    const fetchAreas = async () => {
      try {
        const res = await API.get("/area-suggestions/"); // ✅ Token auto added by API.js
        setAreas(res.data);
      } catch (err) {
        console.error("Error fetching assigned areas:", err);
        toast.error("Failed to load assigned areas");
      }
    };
    fetchAreas();
  }, []);

  const handleComplete = async (id) => {
    try {
      await API.patch(`/area-suggestions/${id}/`, { status: "Completed" });
      toast.success("✅ Area marked as completed!");
      setAreas((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "Completed" } : a))
      );
    } catch (err) {
      console.error("Error updating status:", err);
      toast.error("Failed to update status");
    }
  };

  return (
    <Container className="mt-5">
      <h3 className="text-success mb-4">🌿 Assigned Cleaning Areas</h3>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Area</th>
            <th>Description</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {areas.length > 0 ? (
            areas.map((area) => (
              <tr key={area.id}>
                <td>{area.area_name}</td>
                <td>{area.description}</td>
                <td>{area.status}</td>
                <td>
                  {area.status !== "Completed" && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleComplete(area.id)}
                    >
                      Mark as Completed
                    </Button>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center text-muted">
                No assigned areas yet.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </Container>
  );
}
