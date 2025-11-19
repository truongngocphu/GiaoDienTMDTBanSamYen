import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Select,
  Space,
  Button,
  Image,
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
  InputNumber,
  Alert,
  Tag,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  LoadingOutlined,
  FileImageOutlined,
  LinkOutlined,
  InfoCircleOutlined,
  // --- THÊM CÁC ICON MỚI CHO HƯỚNG DẪN ---
  PictureOutlined,
  AppstoreOutlined,
  FundOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import styles from "./BannerSlider.module.css";
import {
  getAllBanners,
  createBanner,
  updateBannerById,
  deleteBannerById,
} from "../../../services/apiBanner"; // <-- API CRUD
import { uploadImg } from "../../../services/uploadAPI"; // <-- API Upload

const { Option } = Select;
const { TextArea } = Input;

// --- CẬP NHẬT: Component Hướng dẫn chi tiết ---
const BannerHelp = () => (
  <div className={styles.bannerHelpWrapper}>
    {/* Mục 1: Slider chính */}
    <div className={styles.helpItem}>
      <PictureOutlined className={styles.helpIcon} />
      <div className={styles.helpText}>
        <strong>Slider Chính (Đầu trang)</strong>
        <p>
          Đây là 4 slide ảnh lớn, chạy tự động ở đầu trang chủ.
          <br />
          Nhập "Thứ tự" là: <b>1</b>, <b>2</b>, <b>3</b>, hoặc <b>4</b>.
        </p>
      </div>
    </div>

    {/* Mục 2: Banner Đôi */}
    <div className={styles.helpItem}>
      <AppstoreOutlined className={styles.helpIcon} />
      <div className={styles.helpText}>
        <strong>Banner Đôi (Giữa trang)</strong>
        <p>
          Đây là cặp 2 ảnh tĩnh, nằm cạnh nhau.
          <br />
          Nhập "Thứ tự" là: <b>5</b> (cho ảnh bên trái) và <b>6</b> (cho ảnh bên
          phải).
        </p>
      </div>
    </div>

    {/* Mục 3: Banner Giới thiệu */}
    <div className={styles.helpItem}>
      <FundOutlined className={styles.helpIcon} />
      <div className={styles.helpText}>
        <strong>Banner Giới thiệu & Banner sản phẩm bán chạy</strong>
        <p>
          Banner đơn, dùng để quảng bá về công ty/sự kiện.
          <br />
          Nhập "Thứ tự" là: <b>7</b>.
        </p>
        <p>
          Banner đơn, đoạn sản phẩm bán chạy
          <br />
          Nhập "Thứ tự" là: <b>12</b>.
        </p>
      </div>
    </div>

    {/* Mục 4: Slider Chân trang */}
    <div className={styles.helpItem}>
      <TeamOutlined className={styles.helpIcon} />
      <div className={styles.helpText}>
        <strong>Slider gần Chân trang</strong>
        <p>
          Dành cho 4 banner nhỏ.
          <br />
          Nhập "Thứ tự" là: <b>8</b>, <b>9</b>, <b>10</b>, hoặc <b>11</b>.
        </p>
      </div>
    </div>
  </div>
);

const BannerSlider = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    hienThi: "",
  });
  const [sorter, setSorter] = useState({
    field: "thuTu",
    order: "ascend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  // --- Fetch Data (Giữ nguyên) ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllBanners(params);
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
      hienThi: filters.hienThi,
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

  // --- Handlers (Giữ nguyên) ---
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
    form.setFieldsValue({ hienThi: true, thuTu: 0 });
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
      await deleteBannerById(id);
      message.success("Đã xóa banner");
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
    try {
      const values = await form.validateFields();
      values.image = imageUrl;

      if (editingRecord) {
        await updateBannerById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        await createBanner(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      form.resetFields();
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

  // --- Columns (Giữ nguyên) ---
  const columns = [
    {
      title: "Ảnh Banner",
      dataIndex: "image",
      key: "image",
      width: 250,
      render: (image) =>
        image ? (
          <Image
            src={image}
            alt="Banner"
            width={200}
            className={styles.tableImage}
          />
        ) : (
          <FileImageOutlined style={{ fontSize: 24, color: "#ccc" }} />
        ),
    },
    {
      title: "Mô tả / Link",
      dataIndex: "moTa",
      key: "moTa",
      render: (text, record) => (
        <div className={styles.itemInfoText}>
          <span className={styles.itemMota}>{text}</span>
          {record.linkURL && (
            <a
              href={record.linkURL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.itemLink}
            >
              <LinkOutlined /> {record.linkURL}
            </a>
          )}
        </div>
      ),
    },
    {
      title: "Thứ tự",
      dataIndex: "thuTu",
      key: "thuTu",
      align: "center",
      sorter: true,
      width: 100,
    },
    {
      title: "Trạng thái",
      dataIndex: "hienThi",
      key: "hienThi",
      align: "center",
      width: 120,
      render: (hienThi) => (
        <Tag color={hienThi ? "success" : "default"}>
          {hienThi ? "Đang hiển thị" : "Đã tắt"}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      key: "action",
      align: "center",
      width: 120,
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
        {/* ... (Phần Header, Filter, Table giữ nguyên) ... */}
        <Row
          justify="space-between"
          align="middle"
          className={styles.pageHeader}
        >
          <Col>
            <h1 className={styles.pageTitle}>Quản lý Banner</h1>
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
              placeholder="Tìm theo mô tả, link..."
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
          scroll={{ x: 800 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal (Giữ nguyên) */}
      <Modal
        title={
          editingRecord
            ? "Cập nhật Ảnh Slider trong trang chủ"
            : "Thêm mới Ảnh Slider trong trang chủ"
        }
        open={isModalOpen}
        maskClosable={false}
        onOk={handleModalSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={700}
      >
        <Form form={form} layout="vertical" name="bannerForm">
          <Form.Item
            name="image"
            label="Tải ảnh"
            rules={[{ required: true, message: "Vui lòng tải ảnh lên!" }]}
          >
            <Upload
              name="banner"
              listType="picture-card"
              className={styles.bannerUploader}
              showUploadList={false}
              customRequest={customUploadRequest}
              onChange={handleUploadChange}
              maxCount={1}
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
            <br />
            <p className={styles.uploadHelpText}>
              Kích thước khuyến nghị: 1920x1080 (hoặc 1200x400).
            </p>
          </Form.Item>

          <Form.Item name="moTa" label="Mô tả ngắn (Hiển thị khi SEO)">
            <Input placeholder="VD: Khuyến mãi tháng 11" />
          </Form.Item>

          <Form.Item name="linkURL" label="Link khi nhấn vào Banner (URL)">
            <Input placeholder="Nhập link bài viết vào đây" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="thuTu" label="Thứ tự hiển thị (Xem Hướng dẫn)">
                <InputNumber
                  style={{ width: "100%" }}
                  min={1}
                  max={12}
                  placeholder="Nhập số thứ tự..."
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="hienThi"
                label="Trạng thái"
                valuePropName="checked"
              >
                <Switch checkedChildren="Hiển thị" unCheckedChildren="Đã tắt" />
              </Form.Item>
            </Col>
          </Row>

          {/* Hộp hướng dẫn mới */}
          <Alert
            message="Hướng dẫn Vị trí Banner (Theo 'Thứ tự')"
            description={<BannerHelp />}
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
            className={styles.bannerHelpBox}
          />
        </Form>
      </Modal>
    </div>
  );
};

export default BannerSlider;
