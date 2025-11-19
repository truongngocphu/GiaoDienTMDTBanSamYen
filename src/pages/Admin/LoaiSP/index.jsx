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
  Upload,
  Select,
  Tag,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  LoadingOutlined,
  InboxOutlined,
  FileImageOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import styles from "./LoaiSP.module.css";
import {
  getAllLoaiSanPham,
  createLoaiSanPham,
  updateLoaiSanPhamById,
  deleteLoaiSanPhamById,
} from "../../../services/apiLoaiSanPham";
import { getAllLoaiSPCon } from "../../../services/apiLoaiSPCon";
import { uploadSliderImgs } from "../../../services/uploadAPI";

const { TextArea } = Input;
const { Option } = Select;

const LoaiSP = () => {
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

  const [uploading, setUploading] = useState(false);
  const [fileList, setFileList] = useState([]); // 👈 Dùng mảng này

  const [loaiConOptions, setLoaiConOptions] = useState([]);
  const [loaiConLoading, setLoaiConLoading] = useState(false);

  // --- Fetch Data (Bảng) ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllLoaiSanPham(params);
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

  // --- Fetch Data (Cho Select) ---
  const fetchLoaiCon = useCallback(async () => {
    setLoaiConLoading(true);
    try {
      const res = await getAllLoaiSPCon({ page: 1, limit: 1000 });
      if (res.success) {
        setLoaiConOptions(res.data);
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách loại con!");
    } finally {
      setLoaiConLoading(false);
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
    setFileList([]);
    fetchLoaiCon();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);

    // Sửa tên key 'loaiCon' -> 'loaiCon'
    const loaiConIds = record.loaiCon.map((item) => item._id);
    form.setFieldsValue({
      ...record,
      loaiCon: loaiConIds, // 👈 Sửa key
    });

    // --- SỬA LỖI FILL ẢNH ---
    // Model của bạn dùng 'image' (array), không phải 'image' (string)
    const imageList = (record.image || []).map((url, index) => ({
      uid: `${-index}`,
      name: `image-${index}.png`,
      status: "done",
      url: url,
    }));
    setFileList(imageList);
    // --- KẾT THÚC SỬA LỖI ---

    fetchLoaiCon();
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteLoaiSanPhamById(id);
      message.success("Đã xóa Loại sản phẩm");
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

  const handleModalSubmit = async () => {
    setLoading(true);
    try {
      const values = await form.validateFields();

      // (Logic upload giữ nguyên)
      const oldImageUrls = fileList
        .filter((f) => f.url && !f.originFileObj)
        .map((f) => f.url);
      const newImageFiles = fileList
        .filter((f) => f.originFileObj)
        .map((f) => f.originFileObj);

      let uploadedImageUrls = [];
      if (newImageFiles.length > 0) {
        const res = await uploadSliderImgs(newImageFiles);
        uploadedImageUrls = res.data.map((item) => item.url);
      }

      values.image = [...oldImageUrls, ...uploadedImageUrls];

      if (editingRecord) {
        await updateLoaiSanPhamById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        await createLoaiSanPham(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      setFileList([]);
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Thao tác thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };
  const handleUploadRemove = (file) => {};

  // --- Columns (Cập nhật render ảnh) ---
  const columns = [
    {
      title: "Loại Sản Phẩm",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div className={styles.itemInfo}>
          {/* --- SỬA LẠI CÁCH HIỂN THỊ 2 ẢNH --- */}
          <Space size={4}>
            <Avatar
              src={record.image?.[0]} // 👈 Lấy ảnh 1
              icon={<FileImageOutlined />}
              size={40}
              shape="square"
            />
            {record.image?.[1] && ( // 👈 Chỉ hiển thị nếu có ảnh 2
              <Avatar
                src={record.image?.[1]}
                icon={<FileImageOutlined />}
                size={40}
                shape="square"
              />
            )}
          </Space>
          {/* --- KẾT THÚC SỬA --- */}
          <div className={styles.itemInfoText}>
            <span className={styles.itemName}>{record.name}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Các Loại Con",
      dataIndex: "loaiCon", // 👈 Sửa tên key
      key: "loaiCon",
      width: "30%",
      render: (loaiConArray) => (
        <div className={styles.loaiConTags}>
          {loaiConArray?.length > 0 ? (
            loaiConArray.map((item) => (
              <Tag color="blue" key={item._id} className={styles.blockTag}>
                {item.name}
              </Tag>
            ))
          ) : (
            <Tag>Chưa có</Tag>
          )}
        </div>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "mota",
      key: "mota",
      width: "30%",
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
            <h1 className={styles.pageTitle}>Quản lý Loại Sản Phẩm</h1>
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
          scroll={{ x: 900 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal (Cập nhật) */}
      <Modal
        title={editingRecord ? "Cập nhật Loại SP" : "Thêm mới Loại SP"}
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={700}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" name="loaiSPForm">
          <Form.Item
            name="name"
            label="Tên Loại Sản Phẩm"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="loaiCon" // 👈 Sửa tên key
            label="Chọn các Loại Sản Phẩm Con liên quan"
          >
            <Select
              mode="multiple"
              allowClear
              style={{ width: "100%" }}
              placeholder="Chọn các loại con..."
              loading={loaiConLoading}
              filterOption={(input, option) =>
                (option?.children ?? "")
                  .toLowerCase()
                  .indexOf(input.toLowerCase()) >= 0
              }
            >
              {loaiConOptions.map((option) => (
                <Option key={option._id} value={option._id}>
                  {option.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="image" // 👈 Sửa tên key
            label="Hình ảnh (Yêu cầu 2 ảnh)"
            rules={[
              {
                required: true,
                message: "Vui lòng tải lên 2 ảnh!",
                validator: () => {
                  if (fileList.length >= 2) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Vui lòng tải lên đủ 2 ảnh.")
                  );
                },
              },
            ]}
          >
            <Upload.Dragger
              name="files"
              listType="picture-card"
              fileList={fileList}
              multiple={true}
              onChange={handleUploadChange}
              onRemove={handleUploadRemove}
              beforeUpload={() => false}
              accept="image/*"
              maxCount={2} // Giới hạn 2 ảnh
              className={fileList.length >= 2 ? styles.uploadListFull : ""}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">Kéo thả hoặc nhấn để tải lên</p>
              <p className="ant-upload-hint">Yêu cầu đúng 2 ảnh.</p>
            </Upload.Dragger>
          </Form.Item>

          <Form.Item name="mota" label="Mô tả ngắn">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LoaiSP;
