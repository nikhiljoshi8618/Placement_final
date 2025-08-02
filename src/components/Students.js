import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Table,
  Button,
  Modal,
  Form,
  Row,
  Col,
  Alert,
} from "react-bootstrap";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    rollNumber: "",
    branch: "",
    cgpa: "",
    company: "",
    package: "",
    placementDate: "",
    email: "",
    phonenumber: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/placedstudents");
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddStudent = async () => {
  const {
    name,
    rollNumber,
    branch,
    cgpa,
    company,
    package: pkg,
    placementDate,
    email,
    phonenumber,
  } = formData;

  // Empty field validation
  if (
    !name ||
    !rollNumber ||
    !branch ||
    !cgpa ||
    !company ||
    !pkg ||
    !placementDate ||
    !email ||
    !phonenumber
  ) {
    setError("All fields are required");
    return;
  }

  // Name should contain only alphabets and spaces
  const nameRegex = /^[A-Za-z ]+$/;
  if (!nameRegex.test(name)) {
    setError("Name should only contain alphabets and spaces");
    return;
  }

  // Phone number should be exactly 10 digits
  const phoneRegex = /^\d{10}$/;
  if (!phoneRegex.test(phonenumber)) {
    setError("Phone number must be exactly 10 digits");
    return;
  }

  // Email must end with @gmail.com
  const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
  if (!emailRegex.test(email)) {
    setError("Email must be a valid @gmail.com address");
    return;
  }

  // Branch to branch code mapping
  const branchCodeMap = {
    CSE: "cs",
    ISE: "is",
    ME: "me",
    CV: "cv",
    AI: "ai",
    EC: "ec",
    EE: "ee",
    CH: "ch",
  };

  const branchUpper = branch.toUpperCase();
  const expectedCode = branchCodeMap[branchUpper];

  if (!expectedCode) {
    setError("Invalid branch selected");
    return;
  }

  // USN validation based on expected pattern
  const usnRegex = new RegExp(`^2sd\\d{2}${expectedCode}\\d{3}$`, "i");
  if (!usnRegex.test(rollNumber)) {
    setError(
      `USN should follow format: 2sdYY${expectedCode}NNN (e.g., 2sd22${expectedCode}001)`
    );
    return;
  }

  // All validations passed — send POST request
  try {
    await axios.post("http://localhost:5000/api/placedstudents", {
      name,
      rollNumber,
      branch,
      cgpa,
      company,
      package: pkg,
      placementDate,
      email,
      phonenumber,
    });

    setSuccess("Student added successfully");
    setError("");
    setFormData({
      name: "",
      rollNumber: "",
      branch: "",
      cgpa: "",
      company: "",
      package: "",
      placementDate: "",
      email: "",
      phonenumber: "",
    });
    fetchStudents();
    setShowModal(false);
  } catch (error) {
    console.error("Error adding student:", error);
    setError("Failed to add student");
  }
};


  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Manage Students</h3>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          Add Student
        </Button>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Table striped bordered hover>
        <thead>
  <tr>
    <th>#</th>
    <th>Name</th>
    <th>USN</th>
    <th>Branch</th>
    <th>CGPA</th>
    <th>Company</th>
    <th>Package</th>
    <th>Tier Eligibility</th>
    <th>Email</th>
    <th>Phone</th>
  </tr>
</thead>

        <tbody>
          {students.map((student, idx) => {
            const pkg = parseFloat(student.package);
            let tier = "";
            if (pkg >= 7.5) {
              tier = "Tier 1";
            } else if (pkg >= 5) {
              tier = "Tier 2";
            } else if (pkg >= 3) {
              tier = "Tier 3";
            } else {
              tier = "Below Tier 3";
            }

            return (
              <tr key={student._id}>
  <td>{idx + 1}</td>
  <td>{student.name}</td>
  <td>{student.rollNumber}</td>
  <td>{student.branch}</td>
  <td>{student.cgpa}</td>
  <td>{student.company}</td>
  <td>{student.package} LPA</td>
  <td>{tier}</td>
  <td>{student.email}</td>
  <td>{student.phonenumber}</td>
</tr>

            );
          })}
        </tbody>
      </Table>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Student</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col>
                <Form.Group>
                  <Form.Label>Name</Form.Label>
                  <Form.Control name="name" value={formData.name} onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>Roll Number</Form.Label>
                  <Form.Control name="rollNumber" value={formData.rollNumber} onChange={handleChange} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col>
                <Form.Group>
                  <Form.Label>Branch</Form.Label>
                  <Form.Control name="branch" value={formData.branch} onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>CGPA</Form.Label>
                  <Form.Control name="cgpa" type="number" step="0.01" value={formData.cgpa} onChange={handleChange} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col>
                <Form.Group>
                  <Form.Label>Company</Form.Label>
                  <Form.Control name="company" value={formData.company} onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>Package (LPA)</Form.Label>
                  <Form.Control name="package" value={formData.package} onChange={handleChange} />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group>
              <Form.Label>Placement Date</Form.Label>
              <Form.Control type="date" name="placementDate" value={formData.placementDate} onChange={handleChange} />
            </Form.Group>
            <Row>
              <Col>
                <Form.Group>
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group>
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control name="phonenumber" value={formData.phonenumber} onChange={handleChange} />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleAddStudent}>
            Save Student
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default Students;
