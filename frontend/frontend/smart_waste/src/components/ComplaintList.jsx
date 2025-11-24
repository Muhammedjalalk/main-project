import React, { useEffect, useState } from "react";
import { Card, Badge, Spinner, Button } from "react-bootstrap";
import { toast } from "react-toastify";
import API from "../api";

export default function ComplaintList({ refreshTrigger }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch all complaints
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await API.get("/complaints/");
      setComplaints(res.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [refreshTrigger]);

  // 🌀 Loading state
  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="success" />
        <p className="mt-2 text-muted">Loading complaints...</p>
      </div>
    );
  }

  // 📭 No complaints
  if (complaints.length === 0) {
    return (
      <p className="text-center mt-4 text-muted">
        No complaints submitted yet.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <h4 className="text-success fw-bold mb-4 text-center">
        📋 My Complaints
      </h4>

      {complaints.map((c) => (
        <Card
          key={c.id}
          className="p-3 mb-3 shadow-sm border-0 rounded-4"
          style={{ backgroundColor: "#f9fdf9" }}
        >
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="fw-bold text-dark">Complaint #{c.id}</h5>
            <Badge
              bg={
                c.status === "Pending"
                  ? "warning"
                  : c.status === "Assigned"
                  ? "info"
                  : c.status === "Cleaned"
                  ? "primary"
                  : "success"
              }
              text={c.status === "Pending" ? "dark" : "light"}
            >
              {c.status}
            </Badge>
          </div>

          {/* Description */}
          <p className="mt-2 mb-1">
            <strong>Description:</strong> {c.description}
          </p>

          {/* Location */}
          <p className="mb-1">
            <strong>Location:</strong>{" "}
            <a
              href={`https://www.google.com/maps?q=${c.location}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-decoration-none"
            >
              {c.location || "N/A"}
            </a>
          </p>

          {/* Image */}
          {c.image && (
            <div className="mt-2">
              <img
                src={`http://127.0.0.1:8000${c.image}`}
                alt="Complaint"
                className="img-fluid rounded"
                style={{ maxHeight: "200px", objectFit: "cover" }}
              />
            </div>
          )}

          {/* Reward info */}
          {c.reward && (
            <p className="mt-2 text-success fw-bold">
              🎁 Reward Earned: {c.reward.points} points
            </p>
          )}

          {/* Footer */}
          <p className="text-muted mt-2 mb-0">
            Submitted on: {new Date(c.created_at).toLocaleString()}
          </p>

          {/* For Picker/Admin (Optional Future Use) */}
          {c.status === "Pending" && (
            <div className="text-end mt-3">
              <Button variant="outline-primary" size="sm" disabled>
                Waiting for Action
              </Button>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
