import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  Spinner,
  Container,
  Row,
  Col,
  Button,
  Alert,
} from "react-bootstrap";
import { motion } from "framer-motion";
import "./UpcomingPlacements.css";

const UpcomingPlacements = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlacements = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/placements");
        const sorted = res.data.sort(
          (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
        );
        setPlacements(sorted);
      } catch (error) {
        console.error("Error fetching placements:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlacements();
  }, []);

  const handleDownload = (url, filename) => {
    if (!url) {
      alert("No file URL found. Please contact support.");
      return;
    }

    const downloadUrl = url.replace("/upload/", "/upload/fl_attachment/");
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename || "document.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div
        className="loading-container d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "50vh" }}
      >
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Fetching placement updates...</p>
      </div>
    );
  }

  return (
    <Container className="upcoming-placements-container py-4">
      <h2 className="mb-4 text-center">Placement Notifications</h2>

      {placements.length === 0 ? (
        <Alert variant="info" className="text-center">
          <h5>No placement notifications available</h5>
          <p>Please check back later for new opportunities.</p>
        </Alert>
      ) : (
        <Row>
          {placements.map((placement, index) => (
            <Col md={6} lg={4} key={placement._id || index} className="mb-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="placement-card shadow-sm h-100">
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="text-primary">
                      {placement.companyName}
                    </Card.Title>
                    <Card.Text className="flex-grow-1">
                      {placement.description}
                    </Card.Text>

                    {placement.timestamp && (
                      <div className="mb-3">
                        <p className="text-muted small mb-1">
                          📅 Posted:{" "}
                          {new Date(placement.timestamp).toLocaleDateString()} at{" "}
                          {new Date(placement.timestamp).toLocaleTimeString()}
                        </p>
                        <p className="text-danger small mb-0">
                          ⏳ Deadline:{" "}
                          {new Date(
                            new Date(placement.timestamp).getTime() +
                              2 * 24 * 60 * 60 * 1000
                          ).toLocaleDateString()}{" "}
                          at{" "}
                          {new Date(
                            new Date(placement.timestamp).getTime() +
                              2 * 24 * 60 * 60 * 1000
                          ).toLocaleTimeString()}
                        </p>
                      </div>
                    )}

                    {placement.fileURL && (
                      <div className="mb-3">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() =>
                            handleDownload(placement.fileURL, placement.fileName)
                          }
                          className="w-100"
                        >
                          📥 Download {placement.fileName}
                        </Button>
                        <small className="text-muted d-block mt-1">
                          📎 {placement.fileName} ({placement.fileType?.toUpperCase()})
                        </small>
                      </div>
                    )}

                    <Button
                      variant="success"
                      className="w-100 mt-auto"
                      onClick={() =>
                        window.open(
                          "https://docs.google.com/forms/d/e/1FAIpQLSdeK7o6YXL8PmZAtnrN-T3lW77FMlxonPH6Eh6EHI7j_hQpJg/viewform?usp=header",
                          "_blank"
                        )
                      }
                    >
                      📝 Apply Here
                    </Button>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default UpcomingPlacements;
