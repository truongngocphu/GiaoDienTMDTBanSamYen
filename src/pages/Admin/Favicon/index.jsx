import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Select, // 👈 Thêm Select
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
  Upload,
  Switch,
  Tag, // 👈 Thêm Switch
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  LoadingOutlined,
  FileImageOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import styles from "./Favicon.module.css";
import {
  getAllFavicons,
  createFavicon,
  updateFaviconById,
  deleteFaviconById,
} from "../../../services/apiFavicon"; // <-- API CRUD
import { uploadImg } from "../../../services/uploadAPI"; // <-- API Upload

const { Option } = Select;

const Favicon = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    hienThi: "", // 👈 Thêm filter
  });
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  // --- State cho Upload ---
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  // --- Fetch Data ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllFavicons(params);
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
      hienThi: filters.hienThi, // 👈 Thêm filter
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

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value || "" }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleAddNew = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ hienThi: true }); // Mặc định là true
    setImageUrl(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      // 'hienThi' đã có trong record
    });
    setImageUrl(record.image);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteFaviconById(id);
      message.success("Đã xóa favicon");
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
      values.image = imageUrl; // Gán URL ảnh

      if (editingRecord) {
        // Cập nhật
        await updateFaviconById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createFavicon(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      setImageUrl(null);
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

  // --- Handler cho Upload Ảnh (Giữ nguyên) ---
  const handleUploadChange = (info) => {
    if (info.file.status === "uploading") setUploading(true);
    if (info.file.status === "done" || info.file.status === "error")
      setUploading(false);
  };

  const customUploadRequest = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      const res = await uploadImg(file);
      const url = res.data.url;
      setImageUrl(url);
      form.setFieldsValue({ image: url });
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
      title: "Favicon",
      dataIndex: "image",
      key: "image",
      render: (image, record) => (
        <div className={styles.itemInfo}>
          <Avatar
            src={image}
            icon={<FileImageOutlined />}
            size={40}
            shape="square"
          />
          <div className={styles.itemInfoText}>
            <span className={styles.itemMota}>{record.moTa}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "hienThi",
      key: "hienThi",
      render: (hienThi) => (
        <Tag color={hienThi ? "success" : "default"}>
          {hienThi ? "Đang hiển thị" : "Đã tắt"}
        </Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      sorter: true,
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
            <h1 className={styles.pageTitle}>Quản lý Favicon</h1>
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
              placeholder="Tìm theo mô tả..."
              allowClear
              onSearch={(value) => debouncedSearch(value)}
              onChange={(e) => debouncedSearch(e.target.value)}
              size="large"
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Select
              placeholder="Lọc theo trạng thái"
              allowClear
              onChange={(value) => handleFilterChange("hienThi", value)}
              style={{ width: "100%" }}
              size="large"
            >
              <Option value="true">Đang hiển thị</Option>
              <Option value="false">Đã tắt</Option>
            </Select>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data}
          rowKey="_id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 600 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal cho Thêm mới / Cập nhật */}
      <Modal
        title={
          editingRecord ? "Cập nhật Favicon/Logo" : "Thêm mới Favicon/Logo"
        }
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" name="faviconForm">
          <Form.Item
            name="moTa"
            label="Mô tả"
            rules={[{ required: true, message: "Vui lòng nhập mô tả!" }]}
          >
            <Input placeholder="VD: Favicon cho tab trình duyệt, Logo chính..." />
          </Form.Item>

          <Form.Item
            name="image"
            label="Tải ảnh lên"
            rules={[{ required: true, message: "Vui lòng tải ảnh lên!" }]}
          >
            <Upload
              name="avatar"
              listType="picture-card"
              className={styles.avatarUploader}
              showUploadList={false}
              customRequest={customUploadRequest}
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
            {/* --- LƯU Ý KÍCH THƯỚC --- */}
            <br />
            <p className={styles.uploadHelpText}>
              Lưu ý: Favicon nên là ảnh vuông (.png, .ico).
              <br />
              Kích thước khuyến nghị: 32x32 hoặc 64x64 pixels.
            </p>
          </Form.Item>

          <Form.Item name="hienThi" label="Trạng thái" valuePropName="checked">
            <Switch checkedChildren="Hiển thị" unCheckedChildren="Đã tắt" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Favicon;
