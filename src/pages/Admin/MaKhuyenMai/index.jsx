import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Select,
  Space,
  Button,
  Tag,
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  InputNumber,
  DatePicker,
  Switch,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  PercentageOutlined,
  DollarCircleOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs"; // Cần cài đặt: npm install dayjs
import styles from "./MaKhuyenMai.module.css";
import {
  getAllMaKhuyenMai,
  createMaKhuyenMai,
  updateMaKhuyenMaiById,
  deleteMaKhuyenMaiById,
} from "../../../services/apiMaKhuyenMai"; // <-- Chỉnh lại đường dẫn nếu cần

const { Option } = Select;

// Hàm helper format tiền tệ
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const MaKhuyenMai = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    loaiGiam: "",
    kichHoat: "",
  });
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  // --- Fetch Data ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllMaKhuyenMai(params);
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
      loaiGiam: filters.loaiGiam,
      kichHoat: filters.kichHoat,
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
    form.setFieldsValue({ kichHoat: true }); // Mặc định là true
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    // Chuyển đổi ngày tháng sang dayjs object cho DatePicker
    form.setFieldsValue({
      ...record,
      ngayBatDau: record.ngayBatDau ? dayjs(record.ngayBatDau) : null,
      ngayKetThuc: record.ngayKetThuc ? dayjs(record.ngayKetThuc) : null,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteMaKhuyenMaiById(id);
      message.success("Đã xóa mã khuyến mãi");
      fetchData({
        page: pagination.current,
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
      if (editingRecord) {
        // Cập nhật
        await updateMaKhuyenMaiById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createMaKhuyenMai(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      fetchData({
        page: 1, // Reset về trang 1
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Thao tác thất bại!");
    }
  };

  // --- Columns Definition for Table ---
  const columns = [
    {
      title: "Tên mã",
      dataIndex: "tenma",
      key: "tenma",
      render: (text) => <Tag color="red">{text}</Tag>,
    },
    {
      title: "Mô tả",
      dataIndex: "mota",
      key: "mota",
      width: 300,
    },
    {
      title: "Giá trị giảm",
      dataIndex: "giaTriGiam",
      key: "giaTriGiam",
      render: (value, record) => (
        <Tag
          color={record.loaiGiam === "phanTram" ? "blue" : "purple"}
          icon={
            record.loaiGiam === "phanTram" ? (
              <PercentageOutlined />
            ) : (
              <DollarCircleOutlined />
            )
          }
        >
          {record.loaiGiam === "phanTram" ? `${value}%` : formatCurrency(value)}
        </Tag>
      ),
    },
    {
      title: "Điều kiện (Từ)",
      dataIndex: "dieuKienApDung",
      key: "dieuKienApDung",
      render: (amount) => formatCurrency(amount),
    },
    {
      title: "Giảm tối đa",
      dataIndex: "giamToiDa",
      key: "giamToiDa",
      render: (amount) => (amount > 0 ? formatCurrency(amount) : "Không"),
    },
    {
      title: "Số lượng",
      dataIndex: "soLuongMa",
      key: "soLuongMa",
      align: "center",
      sorter: true,
    },
    {
      title: "Thời gian hiệu lực", // <-- 1. Đổi tiêu đề
      dataIndex: "ngayBatDau", // <-- 2. Đặt dataIndex (để sorter hoạt động)
      key: "thoiGian",
      sorter: true, // Sắp xếp theo ngày bắt đầu
      width: 200, // Thêm chiều rộng
      render: (
        text,
        record // <-- 3. Dùng 'record' để lấy cả 2 ngày
      ) => (
        <div className={styles.dateRange}>
          <span>Bắt đầu: {dayjs(record.ngayBatDau).format("DD/MM/YYYY")}</span>{" "}
          <br />
          <span>
            Kết thúc: {dayjs(record.ngayKetThuc).format("DD/MM/YYYY")}
          </span>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "kichHoat",
      key: "kichHoat",
      render: (kichHoat) => (
        <Tag color={kichHoat ? "success" : "default"}>
          {kichHoat ? "Kích hoạt" : "Đã tắt"}
        </Tag>
      ),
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
              title="Bạn chắc chắn muốn xóa mã này?"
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
            <h1 className={styles.pageTitle}>Quản lý Mã Khuyến Mãi</h1>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={handleAddNew}
              className={styles.addButton} // Thêm class rực rỡ
            >
              Thêm mới
            </Button>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className={styles.filterControls}>
          <Col xs={24} sm={12} lg={8}>
            <Input.Search
              placeholder="Tìm theo tên mã, mô tả..."
              allowClear
              onSearch={(value) => debouncedSearch(value)}
              onChange={(e) => debouncedSearch(e.target.value)}
              size="large"
            />
          </Col>
          <Col xs={12} sm={6} lg={4}>
            <Select
              placeholder="Loại giảm"
              allowClear
              onChange={(value) => handleFilterChange("loaiGiam", value)}
              style={{ width: "100%" }}
              size="large"
            >
              <Option value="phanTram">Phần trăm (%)</Option>
              <Option value="tienMat">Tiền mặt (VND)</Option>
            </Select>
          </Col>
          <Col xs={12} sm={6} lg={4}>
            <Select
              placeholder="Trạng thái"
              allowClear
              onChange={(value) => handleFilterChange("kichHoat", value)}
              style={{ width: "100%" }}
              size="large"
            >
              <Option value="true">Kích hoạt</Option>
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
          scroll={{ x: 1200 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal cho Thêm mới / Cập nhật */}
      <Modal
        title={editingRecord ? "Cập nhật Mã" : "Thêm mới Mã Khuyến Mãi"}
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={700}
      >
        <Form form={form} layout="vertical" name="maKhuyenMaiForm">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="tenma"
                label="Tên mã (VD: GIAM50K)"
                rules={[{ required: true, message: "Vui lòng nhập tên mã!" }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="soLuongMa"
                label="Số lượng mã"
                rules={[{ required: true, message: "Vui lòng nhập số lượng!" }]}
              >
                <InputNumber style={{ width: "100%" }} min={0} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="mota" label="Mô tả">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="loaiGiam"
                label="Loại giảm"
                rules={[
                  { required: true, message: "Vui lòng chọn loại giảm!" },
                ]}
              >
                <Select>
                  <Option value="phanTram">Giảm theo Phần trăm (%)</Option>
                  <Option value="tienMat">Giảm theo Tiền mặt (VND)</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="giaTriGiam"
                label="Giá trị giảm (Nhập 5 cho 5% hoặc 50000 cho 50K)"
                rules={[{ required: true, message: "Vui lòng nhập giá trị!" }]}
              >
                <InputNumber style={{ width: "100%" }} min={0} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="giamToiDa"
                label="Giảm tối đa (Bỏ trống nếu là 'Tiền mặt')"
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="dieuKienApDung"
                label="Điều kiện (Đơn hàng tối thiểu)"
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="ngayBatDau" label="Ngày bắt đầu">
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="ngayKetThuc"
                label="Ngày kết thúc"
                rules={[{ required: true, message: "Vui lòng chọn ngày!" }]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="kichHoat" label="Trạng thái" valuePropName="checked">
            <Switch checkedChildren="Kích hoạt" unCheckedChildren="Đã tắt" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MaKhuyenMai;
