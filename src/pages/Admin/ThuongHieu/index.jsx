import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Space,
  Button,
  Avatar,
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  Upload, // 👈 Thêm Upload
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  LoadingOutlined, // 👈 Thêm Loading
  UploadOutlined, // 👈 Thêm Upload
  FileImageOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import styles from "./ThuongHieu.module.css";
import {
  getAllThuongHieu,
  createThuongHieu,
  updateThuongHieuById,
  deleteThuongHieuById,
} from "../../../services/apiThuongHieu"; // <-- API CRUD
import { uploadImg } from "../../../services/uploadAPI";

const { TextArea } = Input;

const ThuongHieu = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({ search: "" });
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  // --- State mới cho Upload ---
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null); // URL ảnh để preview

  // --- Fetch Data ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllThuongHieu(params);
      if (res.success) {
        setData(res.data);
        setPagination((prev) => ({
          ...prev,
          total: res.total,
          current: Number(res.currentPage),
        }));
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      search: filters.search,
      sortField: sorter.field,
      sortOrder: sorter.order,
    };
    fetchData(params);
  }, [pagination.current, pagination.pageSize, filters, sorter, fetchData]);

  const debouncedSearch = useCallback(
    debounce((value) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 500),
    []
  );

  // --- Handlers ---
  const handleTableChange = (pagination, filters, sorter) => {
    setPagination({
      current: pagination.current,
      pageSize: pagination.pageSize,
      total: pagination.total,
    });
    if (sorter.field) {
      setSorter({ field: sorter.field, order: sorter.order });
    }
  };

  const handleAddNew = () => {
    setEditingRecord(null);
    form.resetFields();
    setImageUrl(null); // Xóa ảnh preview
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setImageUrl(record.image); // Set ảnh preview
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteThuongHieuById(id);
      message.success("Đã xóa thương hiệu");
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Xóa thất bại!");
    }
  };

  // --- Handler cho Modal Submit ---
  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();

      // Gán URL ảnh đã upload vào values
      values.image = imageUrl;

      if (editingRecord) {
        // Cập nhật
        await updateThuongHieuById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createThuongHieu(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      setImageUrl(null); // Reset ảnh
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Thao tác thất bại!");
    }
  };

  // --- Handler cho Upload Ảnh ---
  const handleUploadChange = async (info) => {
    if (info.file.status === "uploading") {
      setUploading(true);
      return;
    }
    if (info.file.status === "done" || info.file.status === "error") {
      setUploading(false);
    }
  };

  const customUploadRequest = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      // Gọi hàm uploadImg bạn đã cung cấp
      const res = await uploadImg(file);

      // Giả sử backend trả về URL trong res.data.path
      // (Bạn cần điều chỉnh 'res.data.path' cho đúng với API của bạn)
      const url = res.data.url;
      console.log("res upload: ", res);

      setImageUrl(url); // Set ảnh preview
      form.setFieldsValue({ image: url }); // SET GIÁ TRỊ VÀO FORM

      onSuccess(res.data);
      message.success(`${file.name} tải lên thành công.`);
    } catch (error) {
      onError(error);
      message.error(`${file.name} tải lên thất bại.`);
    } finally {
      setUploading(false);
    }
  };

  // --- Columns Definition for Table ---
  const columns = [
    {
      title: "Thương hiệu",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div className={styles.itemInfo}>
          <Avatar
            src={record.image}
            icon={<FileImageOutlined />}
            size={40}
            shape="square"
          />
          <div className={styles.itemInfoText}>
            <span className={styles.itemName}>{record.name}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "mota",
      key: "mota",
      width: "40%",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => dayjs(date).format("DD/MM/YYYY"),
    },
    {
      title: "Hành động",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              className={styles.actionButton}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Popconfirm
              title="Bạn chắc chắn muốn xóa mục này?"
              onConfirm={() => handleDelete(record._id)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                danger
                className={styles.actionButton}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.crudPage}>
      <Card bordered={false}>
        <Row
          justify="space-between"
          align="middle"
          className={styles.pageHeader}
        >
          <Col>
            <h1 className={styles.pageTitle}>Quản lý Thương Hiệu</h1>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={handleAddNew}
              className={styles.addButton}
            >
              Thêm mới
            </Button>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className={styles.filterControls}>
          <Col xs={24} sm={12} lg={8}>
            <Input.Search
              placeholder="Tìm theo tên, mô tả..."
              allowClear
              onSearch={(value) => debouncedSearch(value)}
              onChange={(e) => debouncedSearch(e.target.value)}
              size="large"
            />
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data}
          rowKey="_id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 700 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal cho Thêm mới / Cập nhật */}
      <Modal
        title={editingRecord ? "Cập nhật Thương Hiệu" : "Thêm mới Thương Hiệu"}
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" name="thuongHieuForm">
          <Form.Item
            name="name"
            label="Tên Thương Hiệu"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="image"
            label="Ảnh thương hiệu"
            rules={[{ required: true, message: "Vui lòng upload ảnh!" }]}
            // Form item này chỉ dùng để lưu URL (string)
            // Component Upload bên dưới sẽ set giá trị cho nó
          >
            <Upload
              name="avatar"
              listType="picture-card" // Giao diện upload đẹp
              className={styles.avatarUploader}
              showUploadList={false}
              customRequest={customUploadRequest} // 👈 GỌI HÀM UPLOAD
              onChange={handleUploadChange}
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="preview"
                  className={styles.imgPreview}
                />
              ) : (
                <div>
                  {uploading ? <LoadingOutlined /> : <PlusOutlined />}
                  <div style={{ marginTop: 8 }}>Tải lên</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item name="mota" label="Mô tả ngắn">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ThuongHieu;
