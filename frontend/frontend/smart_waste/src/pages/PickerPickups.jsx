import React, { useEffect, useState } from "react";
import { Table, Button, Alert, Spinner, Badge } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api";
import { FaCheckCircle, FaTruck } from "react-icons/fa";

export default function PickerPickups() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPickups = async () => {
      try {
       const res = await API.get("/assigned-pickups/");

        setPickups(res.data);
      } catch {
        toast.error("Failed to load pickups");
      } finally {
        setLoading(false);
      }
    };
    fetchPickups();
  }, []);

  const handleMarkCompleted = async (pickupId) => {
    try {
      await API.post(`/mark-picked/${pickupId}/`);
      setPickups((prev) =>
        prev.map((p) =>
          p.id === pickupId ? { ...p, status: "Completed" } : p
        )
      );
      toast.success("✅ Pickup marked as completed!");
    } catch (err) {
      toast.error("Failed to mark as completed");
      console.error(err);
    }
  };

  return (
    <div className="container mt-4">
      <h4 className="mb-4 fw-bold text-success">
        <FaTruck className="me-2" /> Assigned Pickups
      </h4>

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="border" variant="success" />
          <p className="mt-3 text-muted">Loading pickups...</p>
        </div>
      ) : pickups.length === 0 ? (
        <Alert variant="info" className="text-center">
          No pickups assigned yet.
        </Alert>
      ) : (
        <Table striped bordered hover responsive className="shadow-sm">
          <thead className="table-success text-center">
            <tr>
              <th>Area</th>
              <th>Waste Type</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody className="text-center align-middle">
            {pickups.map((pickup) => (
              <tr key={pickup.id}>
                <td>{pickup.area}</td>
                <td>{pickup.waste_type}</td>
                <td>{pickup.date}</td>
                <td>
                  {pickup.status === "Completed" ? (
                    <Badge bg="success">
                      <FaCheckCircle className="me-1" />
                      Completed
                    </Badge>
                  ) : (
                    <Badge bg="warning" text="dark">
                      {pickup.status}
                    </Badge>
                  )}
                </td>
                <td>
                  {pickup.status === "Pending" || pickup.status === "Assigned" ? (
                    <Button
                      variant="outline-success"
                      size="sm"
                      onClick={() => handleMarkCompleted(pickup.id)}
                    >
                      Mark Completed
                    </Button>
                  ) : (
                    <span className="text-success fw-bold">✓ Done</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
