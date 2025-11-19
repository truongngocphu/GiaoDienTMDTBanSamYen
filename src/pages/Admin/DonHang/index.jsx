import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Tag,
  Space,
  Button,
  Drawer,
  Select,
  message,
  Popconfirm,
  Typography,
  Input, // ✅ Thêm Input
  Card, // ✅ Thêm Card
  Form, // ✅ Thêm Form
  Col, // ✅ Thêm Col
  Row, // ✅ Thêm Row
  Avatar,
  Image,
  Tooltip,
} from "antd";
import {
  EyeOutlined,
  DeleteOutlined,
  ReloadOutlined,
  SearchOutlined, // ✅ Thêm
  ClearOutlined, // ✅ Thêm
} from "@ant-design/icons";
import styles from "./DonHang.module.css";
import {
  getTatCaDonHang,
  getChiTietDonHang,
  capNhatTrangThaiDon,
  xoaDonHang,
} from "../../../services/apiDonHang";
import { useAuth } from "../../../contexts/AuthContext";
import { getAllSanPham } from "../../../services/apiSanPham";

const { Title, Text } = Typography;
const { Option } = Select;

// ... (Giữ nguyên các hàm formatCurrency, getStatusColor, getPaymentStatusColor) ...
// Hàm định dạng tiền tệ (Luôn làm tròn)
const formatCurrency = (n) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(n || 0) / 1000) * 1000);

// Hàm lấy màu cho trạng thái đơn hàng
const getStatusColor = (status) => {
  switch (status) {
    case "Hoàn thành":
      return "green";
    case "Đã hủy":
      return "red";
    case "Đang giao hàng":
      return "blue";
    case "Đang xử lý":
      return "geekblue";
    case "Chờ xác nhận":
      return "gold";
    default:
      return "default";
  }
};

// Hàm lấy màu cho trạng thái thanh toán
const getPaymentStatusColor = (status) => {
  switch (status) {
    case "Đã thanh toán":
      return "green";
    case "Chưa thanh toán":
      return "red";
    case "Hoàn tiền":
      return "purple";
    default:
      return "default";
  }
};

// ✅ === TẠO COMPONENT BỘ LỌC ===
const OrderFilters = ({ onFilter, loading, productList }) => {
  const [form] = Form.useForm();

  const handleFinish = (values) => {
    onFilter(values);
  };

  const handleReset = () => {
    form.resetFields();
    onFilter({});
  };

  return (
    <Card className={styles.filterCard}>
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Row gutter={16}>
          <Col xs={24} sm={12} lg={4}>
            <Form.Item name="search" label="Tìm theo Mã ĐH">
              <Input
                placeholder="Nhập mã đơn hàng..."
                prefix={<SearchOutlined />}
                size="large"
              />
            </Form.Item>
          </Col>
          {/* <Col xs={24} sm={12} lg={6}>
            <Form.Item name="sanPham" label="Lọc theo Tên Sản Phẩm">
              <Input
                placeholder="Nhập tên sản phẩm..."
                prefix={<SearchOutlined />}
              />
            </Form.Item>
          </Col> */}
          <Col xs={24} sm={24} lg={10}>
            <Form.Item name="sanPham" label="Lọc theo Tên Sản Phẩm">
              <Select
                showSearch
                allowClear
                placeholder="Chọn sản phẩm..."
                loading={productList.length === 0}
                filterOption={(input, option) =>
                  (option?.label ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                size="large"
              >
                {productList.map((product) => (
                  <Select.Option
                    key={product._id}
                    value={product.name} // Backend của bạn lọc theo 'tenSP'
                    label={product.name} // Dùng cho 'filterOption'
                  >
                    <Tooltip color="blue" title={`${product.name}`}>
                      <Space>
                        <Image
                          src={product.hinhAnh?.[0] || "/no-image.png"}
                          size="large"
                          width={30}
                        />
                        {product.name}
                      </Space>
                    </Tooltip>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Form.Item name="trangThaiDon" label="Trạng thái đơn hàng">
              <Select placeholder="Tất cả" allowClear size="large">
                <Option value="Chờ xác nhận">Chờ xác nhận</Option>
                <Option value="Đang xử lý">Đang xử lý</Option>
                <Option value="Đang giao hàng">Đang giao hàng</Option>
                <Option value="Hoàn thành">Hoàn thành</Option>
                <Option value="Đã hủy">Đã hủy</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Form.Item name="trangThaiThanhToan" label="Trạng thái thanh toán">
              <Select placeholder="Tất cả" allowClear size="large">
                <Option value="Chưa thanh toán">Chưa thanh toán</Option>
                <Option value="Đã thanh toán">Đã thanh toán</Option>
                <Option value="Hoàn tiền">Hoàn tiền</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row justify="end">
          <Space>
            <Button
              onClick={handleReset}
              icon={<ClearOutlined />}
              loading={loading}
            >
              Xóa bộ lọc
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SearchOutlined />}
              loading={loading}
              className={styles.addButton}
            >
              Tìm đơn hàng
            </Button>
          </Space>
        </Row>
      </Form>
    </Card>
  );
};

// ✅ === COMPONENT CHÍNH ===
const DonHang = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // ✅ State cho phân trang và bộ lọc
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 8,
    total: 0,
  });
  const [filters, setFilters] = useState({});
  const [productList, setProductList] = useState([]);

  // 🔹 Load danh sách đơn hàng (✅ CẬP NHẬT)
  const fetchOrders = useCallback(
    async (pageParams = {}, filterParams = {}) => {
      try {
        setLoading(true);

        // Kết hợp các params
        const params = {
          page: pageParams.current || pagination.current,
          limit: pageParams.pageSize || pagination.pageSize,
          ...filterParams,
        };

        // Xóa các filter rỗng
        Object.keys(params).forEach((key) => {
          if (!params[key]) delete params[key];
        });

        const res = await getTatCaDonHang(token, params);
        if (res?.success) {
          setOrders(res.data);
          setPagination((prev) => ({
            ...prev,
            current: res.page,
            total: res.total,
          }));
        } else {
          message.error("Không thể tải danh sách đơn hàng!");
        }
      } catch (err) {
        console.error(err);
        message.error("Lỗi khi tải đơn hàng!");
      } finally {
        setLoading(false);
      }
    },
    [token, pagination.current, pagination.pageSize]
  ); // Thêm dependencies

  useEffect(() => {
    fetchOrders(pagination, filters);
  }, [fetchOrders, pagination.current, pagination.pageSize, filters]); // Chạy fetchOrders khi state thay đổi

  useEffect(() => {
    const fetchProducts = async () => {
      if (token) {
        // ✅ Gọi API có sẵn của bạn với params
        const res = await getAllSanPham({
          limit: 2000, // Lấy nhiều sản phẩm (hoặc đủ dùng)
        });
        if (res?.success) {
          setProductList(res.data);
        }
      }
    };
    fetchProducts();
  }, [token]);

  // 🔹 Xử lý thay đổi trang
  const handleTableChange = (newPagination) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  // 🔹 Xử lý lọc
  const handleFilterChange = (values) => {
    setFilters(values);
    setPagination((prev) => ({ ...prev, current: 1 })); // Quay về trang 1 khi lọc
  };

  // 🔹 Nút làm mới
  const handleReload = () => {
    setFilters({});
    setPagination((prev) => ({ ...prev, current: 1 }));
    // fetchOrders sẽ tự động chạy lại do dependencies trong useEffect
  };

  // ... (Giữ nguyên các hàm handleView, handleUpdateStatus, handleUpdatePaymentStatus, handleDelete) ...
  // 🔹 Xem chi tiết đơn hàng
  const handleView = async (record) => {
    const res = await getChiTietDonHang(record.maDonHang, token);
    if (res?.success) {
      setSelectedOrder(res.data);
      setDrawerOpen(true);
    } else message.error("Không thể tải chi tiết đơn hàng!");
  };

  // 🔹 Cập nhật trạng thái
  const handleUpdateStatus = async (maDonHang, trangThaiDon) => {
    try {
      setUpdating(true);
      const res = await capNhatTrangThaiDon(maDonHang, { trangThaiDon }, token);
      if (res?.success) {
        message.success("✅ Cập nhật trạng thái thành công!");
        // Tải lại danh sách với filter/page hiện tại
        fetchOrders(pagination, filters);
      } else message.error("Cập nhật thất bại!");
    } catch (err) {
      console.error(err);
      message.error("Lỗi khi cập nhật trạng thái!");
    } finally {
      setUpdating(false);
    }
  };

  // 🔹 Cập nhật trạng thái thanh toán
  const handleUpdatePaymentStatus = async (maDonHang, trangThaiThanhToan) => {
    try {
      setUpdating(true);
      const res = await capNhatTrangThaiDon(
        maDonHang,
        { trangThaiThanhToan },
        token
      );
      if (res?.success) {
        message.success("💰 Cập nhật trạng thái thanh toán thành công!");
        fetchOrders(pagination, filters);
      } else message.error("Cập nhật trạng thái thanh toán thất bại!");
    } catch (err) {
      console.error(err);
      message.error("Lỗi khi cập nhật trạng thái thanh toán!");
    } finally {
      setUpdating(false);
    }
  };

  // 🔹 Xóa đơn hàng
  const handleDelete = async (maDonHang) => {
    try {
      const res = await xoaDonHang(maDonHang, token);
      if (res?.success) {
        message.success("🗑️ Xóa đơn hàng thành công!");
        fetchOrders(pagination, filters);
      } else message.error("Không thể xóa đơn hàng!");
    } catch (err) {
      message.error("Lỗi khi xóa đơn hàng!");
    }
  };

  // 🔹 Cột bảng (✅ CẬP NHẬT `fixed`)
  const columns = [
    {
      title: "Mã đơn hàng",
      dataIndex: "maDonHang",
      key: "maDonHang",
      width: 120,
      fixed: "left",
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: "Thông tin khách mua hàng",
      dataIndex: ["nguoiDung", "hoTen"],
      key: "nguoiDung",
      width: 220,
      render: (_, record) => (
        <div className={styles.customerInfoCell}>
          <Text strong>
            {record?.thongTinGiaoHang?.hoTen || "Khách vãng lai"}
          </Text>
          <Text type="secondary">{record?.thongTinGiaoHang?.email}</Text>
          <Text type="secondary">{record?.thongTinGiaoHang?.soDienThoai}</Text>
          <Text type="secondary">{record?.thongTinGiaoHang?.diaChi}</Text>
        </div>
      ),
    },
    {
      title: "Ngày đặt",
      dataIndex: "ngayDat",
      key: "ngayDat",
      render: (date) => new Date(date).toLocaleString("vi-VN"),
      width: 160,
    },
    {
      title: "Tổng tiền",
      dataIndex: "tongThanhToan",
      key: "tongThanhToan",
      align: "right",
      render: (v) => formatCurrency(v),
      width: 150,
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThaiDon",
      key: "trangThaiDon",
      width: 160,
      render: (status, record) => (
        <Select
          value={status}
          style={{ width: "100%" }}
          onChange={(value) => handleUpdateStatus(record.maDonHang, value)}
          disabled={updating}
        >
          <Option value="Chờ xác nhận">Chờ xác nhận</Option>
          <Option value="Đang xử lý">Đang xử lý</Option>
          <Option value="Đang giao hàng">Đang giao hàng</Option>
          <Option value="Hoàn thành">Hoàn thành</Option>
          <Option value="Đã hủy">Đã hủy</Option>
        </Select>
      ),
    },
    {
      title: "TT Thanh toán",
      dataIndex: "trangThaiThanhToan",
      key: "trangThaiThanhToan",
      width: 160,
      render: (status, record) => (
        <Select
          value={status}
          style={{ width: "100%" }}
          onChange={(value) =>
            handleUpdatePaymentStatus(record.maDonHang, value)
          }
          disabled={updating}
        >
          <Option value="Chưa thanh toán">Chưa thanh toán</Option>
          <Option value="Đã thanh toán">Đã thanh toán</Option>
          <Option value="Hoàn tiền">Hoàn tiền</Option>
        </Select>
      ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
            size="small"
          >
            Xem
          </Button>
          <Popconfirm
            title="Xác nhận xóa đơn hàng này?"
            onConfirm={() => handleDelete(record.maDonHang)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              disabled={updating}
            >
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ... (Giữ nguyên component `renderDrawer`) ...
  const renderDrawer = () => (
    <Drawer
      open={drawerOpen}
      onClose={() => setDrawerOpen(false)}
      width={600}
      title={`Chi tiết đơn hàng #${selectedOrder?.maDonHang}`}
      className={styles.drawer}
    >
      {selectedOrder ? (
        <div className={styles.orderDetails}>
          {/* 1. Tóm tắt cấp cao */}
          <div className={styles.orderSummary}>
            <div className={styles.summaryItem}>
              <Text type="secondary">Ngày đặt hàng</Text>
              <Text strong>
                {new Date(selectedOrder.ngayDat).toLocaleString("vi-VN")}
              </Text>
            </div>
            <div className={styles.summaryItem}>
              <Text type="secondary">Trạng thái đơn hàng</Text>
              <Tag color={getStatusColor(selectedOrder.trangThaiDon)}>
                {selectedOrder.trangThaiDon}
              </Tag>
            </div>
            <div className={styles.summaryItem}>
              <Text type="secondary">Trạng thái thanh toán</Text>
              <Tag
                color={getPaymentStatusColor(selectedOrder.trangThaiThanhToan)}
              >
                {selectedOrder.trangThaiThanhToan}
              </Tag>
            </div>
          </div>

          {/* 2. Thông tin khách hàng */}
          <div className={styles.customerInfo}>
            <h4 className={styles.drawerSectionTitle}>Thông tin giao hàng</h4>
            <div className={styles.infoGrid}>
              <Text type="secondary">Họ tên:</Text>
              <Text strong>{selectedOrder.thongTinGiaoHang.hoTen}</Text>
              <Text type="secondary">Điện thoại:</Text>
              <Text>{selectedOrder.thongTinGiaoHang.soDienThoai}</Text>
              <Text type="secondary">Email:</Text>
              <Text>{selectedOrder.thongTinGiaoHang.email}</Text>
              <Text type="secondary">Địa chỉ:</Text>
              <Text>{selectedOrder.thongTinGiaoHang.diaChi}</Text>
            </div>
          </div>

          {/* 3. Danh sách sản phẩm (kiểu bảng) */}
          <div className={styles.productsList}>
            <h4 className={styles.drawerSectionTitle}>Sản phẩm</h4>
            <div className={styles.productsListHeader}>
              <span>Sản phẩm</span>
              <span>Số lượng</span>
              <span>Thành tiền</span>
            </div>
            {selectedOrder.sanPhams.map((sp, i) => (
              <div key={i} className={styles.productItem}>
                <div className={styles.productDetails}>
                  <img
                    src={sp.hinhAnh?.[0] || "/no-image.png"}
                    alt={sp.tenSP}
                  />
                  <Text className={styles.name}>{sp.tenSP}</Text>
                </div>
                <Text className={styles.qty}>x {sp.soLuong}</Text>
                <Text className={styles.price}>
                  {formatCurrency(sp.thanhTien)}
                </Text>
              </div>
            ))}
          </div>

          {/* 4. Tổng kết tiền */}
          <div className={styles.summary}>
            <p>
              <Text type="secondary">Tạm tính:</Text>
              <Text>{formatCurrency(selectedOrder.tongTienHang)}</Text>
            </p>
            {selectedOrder.giamGia > 0 && (
              <p>
                <Text type="secondary">Giảm giá:</Text>
                <Text type="danger">
                  -{formatCurrency(selectedOrder.giamGia)}
                </Text>
              </p>
            )}
            <p>
              <Text type="secondary">Phí giao hàng:</Text>
              <Text>{formatCurrency(selectedOrder.phiGiaoHang)}</Text>
            </p>
            <div className={styles.total}>
              <Text strong>Tổng thanh toán</Text>
              <Text strong className={styles.totalPrice}>
                {formatCurrency(selectedOrder.tongThanhToan)}
              </Text>
            </div>
          </div>
        </div>
      ) : (
        <p>Đang tải...</p>
      )}
    </Drawer>
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <Title level={3} style={{ margin: 0 }}>
          Quản lý đơn hàng
        </Title>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          onClick={handleReload} // ✅ Đổi sang handleReload
          loading={loading}
          className={styles.addButton}
        >
          Làm mới
        </Button>
      </div>

      {/* ✅ THÊM KHUNG LỌC */}
      <OrderFilters
        onFilter={handleFilterChange}
        loading={loading}
        productList={productList}
      />

      <div className={styles.tableWrapper}>
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="maDonHang"
          loading={loading}
          // ✅ KẾT NỐI PHÂN TRANG
          pagination={pagination}
          onChange={handleTableChange}
          className={styles.table}
          scroll={{ x: 1200 }}
        />
      </div>

      {renderDrawer()}
    </div>
  );
};

export default DonHang;
