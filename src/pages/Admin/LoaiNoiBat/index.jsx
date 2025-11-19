import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Space,
  Button,
  Image, // 👈 Dùng Image của Antd để xem ảnh
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  Upload,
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
import styles from "./LoaiNoiBat.module.css";
import {
  getAllLoaiNoiBat,
  createLoaiNoiBat,
  updateLoaiNoiBatById,
  deleteLoaiNoiBatById,
} from "../../../services/apiLoaiNoiBat"; // <-- API CRUD
import { uploadImg } from "../../../services/uploadAPI"; // <-- API Upload

const { TextArea } = Input;

const LoaiNoiBat = () => {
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

  // --- State cho Upload ---
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  // --- Fetch Data ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllLoaiNoiBat(params);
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
    setImageUrl(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setImageUrl(record.image);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteLoaiNoiBatById(id);
      message.success("Đã xóa Loại nổi bật");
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
        await updateLoaiNoiBatById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createLoaiNoiBat(values);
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

  // --- Handler cho Upload Ảnh ---
  const handleUploadChange = (info) => {
    if (info.file.status === "uploading") setUploading(true);
    if (info.file.status === "done" || info.file.status === "error")
      setUploading(false);
  };

  const customUploadRequest = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      const res = await uploadImg(file); // Gọi hàm upload
      const url = res.data.url; // Lấy URL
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
      title: "Hình ảnh",
      dataIndex: "image",
      key: "image",
      width: 150,
      render: (image) =>
        image ? (
          <Image
            src={image}
            alt="Icon"
            width={80}
            height={80} // Đặt chiều cao cố định
            className={styles.tableImage}
          />
        ) : (
          <FileImageOutlined style={{ fontSize: 24, color: "#ccc" }} />
        ),
    },
    {
      title: "Tên Loại Nổi Bật",
      dataIndex: "name",
      key: "name",
      render: (text) => <span className={styles.itemName}>{text}</span>,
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
            <h1 className={styles.pageTitle}>Quản lý Loại Nổi Bật</h1>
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
          {/* Model này không có filter `hienThi` */}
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
        title={
          editingRecord ? "Cập nhật Loại Nổi Bật" : "Thêm mới Loại Nổi Bật"
        }
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" name="loaiNoiBatForm">
          <Form.Item
            name="name"
            label="Tên Loại Nổi Bật"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="image"
            label="Ảnh Icon/Banner"
            rules={[{ required: true, message: "Vui lòng tải ảnh!" }]}
          >
            <Upload
              name="avatar"
              listType="picture-card" // Dùng ô vuông (picture-card) cho icon
              className={styles.avatarUploader}
              showUploadList={false}
              customRequest={customUploadRequest}
              onChange={handleUploadChange}
              maxCount={1} // Chỉ 1 ảnh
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
            <Input type="hidden" />
            <br />
            <p className={styles.uploadHelpText}>
              Lưu ý: Ảnh nên là ảnh vuông (tỉ lệ 1:1).
              <br />
              Kích thước khuyến nghị: 100x100 pixels.
            </p>
          </Form.Item>

          <Form.Item name="mota" label="Mô tả ngắn">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LoaiNoiBat;
