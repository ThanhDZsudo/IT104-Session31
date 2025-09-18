import axios from "axios";
import React, { useEffect, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Table from "react-bootstrap/Table";
import { Alert } from "react-bootstrap";

interface Post {
  id: number;
  title: string;
  image: string;
  date: string;
  status: boolean;
  content: string;
}

export default function ListPost() {
  const [show, setShow] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [editId, setEditId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    image: "",
    content: "",
    date: "",
    status: false, // mặc định chưa xuất bản
  });

  // Modal cảnh báo
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");

  const handleClose = () => {
    setShow(false);
    setEditId(null);
    setFormData({ title: "", image: "", content: "", date: "", status: false });
  };
  const handleShow = () => setShow(true);

  const getAllPosts = async () => {
    const response = await axios.get("http://localhost:8080/posts");
    setPosts(response.data);
  };

  useEffect(() => {
    getAllPosts();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    // Kiểm tra dữ liệu trước khi gọi API
    if (!formData.title.trim()) {
      setWarningMessage("Tên bài viết không được phép để trống");
      setShowWarning(true);
      return;
    }
    if (!formData.content.trim()) {
      setWarningMessage("Nội dung bài viết không được phép để trống");
      setShowWarning(true);
      return;
    }

    if (editId) {
      await axios.put(`http://localhost:8080/posts/${editId}`, {
        ...formData,
      });
    } else {
      await axios.post("http://localhost:8080/posts", {
        ...formData,
        date: new Date().toISOString().split("T")[0],
      });
    }
    handleClose();
    getAllPosts();
  };

  const handleEdit = (post: Post) => {
    setEditId(post.id);
    setFormData({
      title: post.title,
      image: post.image,
      content: post.content,
      date: post.date,
      status: post.status,
    });
    setShow(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xoá bài viết này?")) {
      await axios.delete(`http://localhost:8080/posts/${id}`);
      getAllPosts();
    }
  };

  const handleToggleStatus = async (post: Post) => {
    await axios.patch(`http://localhost:8080/posts/${post.id}`, {
      status: !post.status,
    });
    getAllPosts();
  };

  const filteredPosts = posts.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h1>Danh sách các bài viết</h1>
      <input
        type="text"
        placeholder="Nhập từ khoá tìm kiếm"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ marginRight: "10px", padding: "5px" }}
      />

      <Button variant="primary" onClick={handleShow} style={{ marginLeft: "10px" }}>
        Thêm mới bài viết
      </Button>

      {/* Modal cảnh báo */}
      <Modal show={showWarning} onHide={() => setShowWarning(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Cảnh báo</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">{warningMessage}</Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowWarning(false)}>
            Hủy
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal thêm/sửa */}
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>{editId ? "Sửa bài viết" : "Thêm bài viết"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tên bài viết</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Hình ảnh bài viết</Form.Label>
              <Form.Control
                type="text"
                name="image"
                value={formData.image}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung bài viết</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="content"
                value={formData.content}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Đóng
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {editId ? "Cập nhật" : "Thêm mới"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>STT</th>
            <th>Tiêu đề</th>
            <th>Hình ảnh</th>
            <th>Ngày viết</th>
            <th>Trạng thái</th>
            <th>Nội dung</th>
            <th>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {filteredPosts.map((item, index) => (
            <tr key={item.id}>
              <td>{index + 1}</td>
              <td>{item.title}</td>
              <td>{item.image}</td>
              <td>{item.date}</td>
              <td>{item.status ? "Đã xuất bản" : "Chưa xuất bản"}</td>
              <td>{item.content}</td>
              <td>
                <Button variant="warning" onClick={() => handleToggleStatus(item)}>
                  Chặn
                </Button>{" "}
                <Button variant="success" onClick={() => handleEdit(item)}>
                  Sửa
                </Button>{" "}
                <Button variant="danger" onClick={() => handleDelete(item.id)}>
                  Xoá
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
    