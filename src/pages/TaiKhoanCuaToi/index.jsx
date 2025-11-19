import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Menu,
  Avatar,
  Form,
  Input,
  Button,
  Upload,
  Table,
  Tag,
  Drawer,
  Space,
  message,
  Modal,
  Card,
  Progress,
} from "antd";
import {
  UserOutlined,
  ShoppingOutlined,
  LogoutOutlined,
  CameraOutlined,
  EditOutlined,
  SaveOutlined,
  LockOutlined,
  GiftOutlined,
  LineChartOutlined,
} from "@ant-design/icons";
import styles from "./TaiKhoanCuaToi.module.css";
import { useAuth } from "../../contexts/AuthContext";
import { getDonHangCuaToi, getChiTietDonHang } from "../../services/apiDonHang";
import {
  getUserProfile,
  capNhatThongTin,
  doiMatKhau,
} from "../../services/apiAuth";
import { uploadImg } from "../../services/uploadAPI";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { scrollToTop } from "../../utils/scrollUtils";
import { getAllHangTV } from "../../services/apiHangTV";

// ✅ Hàm định dạng tiền tệ
const formatCurrency = (n) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(n || 0) / 1000) * 1000);

// ✅ Component chi tiết đơn hàng
const OrderDetails = ({ order }) => {
  if (!order) return null;
  return (
    <div className={styles.orderDetails}>
      <p>
        <strong>Mã đơn hàng:</strong> {order.maDonHang}
      </p>
      <p>
        <strong>Ngày đặt:</strong>
        {new Date(order.ngayDat).toLocaleString("vi-VN")}
      </p>
      <p>
        <strong>Trạng thái đơn:</strong> {order.trangThaiDon}
      </p>
      <p>
        <strong>Thanh toán:</strong> {order.trangThaiThanhToan}
      </p>
      <h5 className={styles.detailTitle}>Sản phẩm trong đơn</h5>
      {order.sanPhams?.map((sp, idx) => (
        <div key={idx} className={styles.detailProductCard}>
          <img
            src={sp.hinhAnh?.[0] || "/no-image.png"}
            alt={sp.tenSP}
            className={styles.detailProductImage}
          />
          <div className={styles.detailProductInfo}>
            <span className={styles.detailProductName}>{sp.tenSP}</span>
            <span className={styles.detailProductQty}>
              Số lượng mua: {sp.soLuong}
            </span>
          </div>
          <span className={styles.detailProductPrice}>
            {formatCurrency(sp.thanhTien)}
          </span>
        </div>
      ))}

      <div className={styles.detailSummary}>
        <p className={styles.centerhaiben}>
          <strong>Tạm tính:</strong> {formatCurrency(order.tongTienHang)}
        </p>
        <p className={styles.centerhaiben}>
          <strong>Phí giao hàng:</strong> {formatCurrency(order.phiGiaoHang)}
        </p>
        {order.giamGia > 0 && (
          <p className={styles.centerhaiben}>
            <strong>Giảm giá:</strong> -{formatCurrency(order.giamGia)}
          </p>
        )}
        <h4 className={styles.detailTotal}>
          <span>Tổng thanh toán:</span>
          <span style={{ color: "red" }}>
            {formatCurrency(order.tongThanhToan)}
          </span>
        </h4>
      </div>

      <h5 className={styles.detailTitle}>Thông tin giao hàng</h5>
      <p>
        <strong>Họ tên:</strong> {order.thongTinGiaoHang.hoTen}
      </p>
      <p>
        <strong>SĐT:</strong> {order.thongTinGiaoHang.soDienThoai}
      </p>
      <p>
        <strong>Địa chỉ:</strong> {order.thongTinGiaoHang.diaChi}
      </p>
    </div>
  );
};

const TaiKhoanCuaToi = () => {
  const { token, user, handleLogout } = useAuth();
  const [activeTab, setActiveTab] = useState("info");
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [isEditing, setIsEditing] = useState(true);
  const [passwordModal, setPasswordModal] = useState(false);
  const [stats, setStats] = useState([]);
  const [hangs, setHangs] = useState([]);

  useEffect(() => {
    const fetchHangs = async () => {
      const res = await getAllHangTV();
      if (res?.success) {
        setHangs(res.data);
      }
    };
    fetchHangs();
  }, []);

  // 🟢 Lấy thông tin user
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getUserProfile(token);
        if (res) {
          setProfile(res);
          form.setFieldsValue({
            hoTen: res.hoTen,
            email: res.email,
            soDienThoai: res.soDienThoai,
            diaChi: res.diaChi,
          });
        }
      } catch {
        message.error("Không thể tải thông tin người dùng");
      }
    };
    fetchProfile();
  }, [token]);

  // 🟢 Lấy danh sách đơn hàng
  useEffect(() => {
    const fetchOrders = async () => {
      const res = await getDonHangCuaToi(token);
      if (res?.success) {
        setOrders(res.data?.orders);
        const mapped = res.data.stats.map((m) => ({
          month: "Tháng " + m.month,
          soDon: m.tongSoDon,
          tongTien: m.tongTien,
        }));
        setStats(mapped);
      }
    };
    fetchOrders();
  }, [token]);

  // 🟢 Cập nhật thông tin
  const handleUpdateInfo = async (values) => {
    const res = await capNhatThongTin(values, token);

    if (res.success) {
      message.success("Cập nhật thành công!");
      setProfile(res.data);
      //   setUser(res.data);
      setIsEditing(false);
    } else message.error("Lỗi cập nhật thông tin!");
  };

  // 🟢 Đổi mật khẩu
  const handleChangePassword = async (values) => {
    try {
      const res = await doiMatKhau(values, token);

      // ⚡ hiển thị đúng message từ backend
      if (res.success) {
        message.success(res.message || "Đổi mật khẩu thành công!");
        setPasswordModal(false);
        passwordForm.resetFields();
        handleLogout();
      } else {
        message.error(res.message || "Đổi mật khẩu thất bại!");
      }
    } catch (err) {
      const backendMsg =
        err?.response?.data?.message ||
        err?.data?.message ||
        err?.message ||
        "Lỗi server!";
      message.error(backendMsg);
    }
  };

  // 🟢 Upload avatar
  const handleUploadAvatar = async ({ file }) => {
    try {
      const res = await uploadImg(file);
      await capNhatThongTin({ avatar: res.data.url }, token);
      setProfile({ ...profile, avatar: res.data.url });
      //   setUser({ ...user, avatar: res.data.url });
      message.success("Đổi ảnh đại diện thành công!");
    } catch {
      message.error("Lỗi upload ảnh!");
    }
  };

  // 🟢 Chi tiết đơn hàng
  const handleViewOrder = async (order) => {
    const res = await getChiTietDonHang(order.maDonHang, token);
    if (res.success) {
      setSelectedOrder(res.data);
      setIsDrawerOpen(true);
    }
  };

  const columns = [
    { title: "Mã ĐH", dataIndex: "maDonHang", key: "maDonHang" },
    {
      title: "Ngày đặt",
      dataIndex: "ngayDat",
      render: (d) => new Date(d).toLocaleDateString("vi-VN"),
    },
    {
      title: "Tổng tiền",
      dataIndex: "tongThanhToan",
      render: (v) => formatCurrency(v),
    },
    {
      title: "Trạng thái",
      dataIndex: "trangThaiDon",
      render: (status) => {
        const colorMap = {
          "Chờ xác nhận": "gold",
          "Đang xử lý": "geekblue",
          "Đang giao hàng": "cyan",
          "Hoàn thành": "green",
          "Đã hủy": "volcano",
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      },
    },
    {
      title: "Chi tiết",
      render: (_, record) => <a onClick={() => handleViewOrder(record)}>Xem</a>,
    },
  ];

  const tongChiTieu = profile?.thongKe?.tongTienDaMua || 0;

  // Danh sách hạng sắp theo điều kiện
  const sorted = [...hangs].sort(
    (a, b) => a.dieuKienTieuThu - b.dieuKienTieuThu
  );

  // Hạng hiện tại của user
  const currentRank = sorted.find((h) => h._id === profile?.hangThanhVien?._id);

  // Hạng kế tiếp
  const nextRank = sorted.find(
    (h) => h.dieuKienTieuThu > currentRank?.dieuKienTieuThu
  );

  // Nếu không còn hạng nào cao hơn
  const isMaxRank = !nextRank;

  // Tiến trình %
  const progressPercent = isMaxRank
    ? 100
    : Math.min((tongChiTieu / nextRank.dieuKienTieuThu) * 100, 100);

  // Số tiền cần thêm
  const tienThieu = isMaxRank ? 0 : nextRank.dieuKienTieuThu - tongChiTieu;

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <Row gutter={[32, 32]}>
          <Col xs={24} lg={6}>
            <div className={`${styles.card} ${styles.sidebarCard}`}>
              <div className={styles.profileHeader}>
                <Avatar
                  size={90}
                  src={profile?.avatar}
                  icon={<UserOutlined />}
                />
                <h4 className={styles.profileName}>{profile?.hoTen}</h4>
                <Upload
                  showUploadList={false}
                  customRequest={handleUploadAvatar}
                >
                  <Button icon={<CameraOutlined />}>Đổi ảnh đại diện</Button>
                </Upload>
              </div>

              <Menu
                mode="inline"
                selectedKeys={[activeTab]}
                onClick={(e) => {
                  setActiveTab(e.key);
                  scrollToTop();
                }}
                className={styles.sidebarMenu}
              >
                <Menu.Item key="info" icon={<UserOutlined />}>
                  Thông tin cá nhân
                </Menu.Item>
                <Menu.Item key="stats" icon={<LineChartOutlined />}>
                  Thống kê mua hàng
                </Menu.Item>

                <Menu.Item key="orders" icon={<ShoppingOutlined />}>
                  Lịch sử đơn hàng
                </Menu.Item>
                <Menu.Item
                  key="password"
                  icon={<LockOutlined />}
                  onClick={() => setPasswordModal(true)}
                >
                  Đổi mật khẩu
                </Menu.Item>
                <Menu.Item
                  key="logout"
                  icon={<LogoutOutlined />}
                  onClick={handleLogout}
                >
                  Đăng xuất
                </Menu.Item>
              </Menu>
            </div>
          </Col>

          <Col xs={24} lg={18}>
            <div className={`${styles.card} ${styles.contentCard}`}>
              {activeTab === "info" && (
                <>
                  <h3 className={styles.tabTitle}>Thông tin cá nhân</h3>
                  <Form
                    layout="vertical"
                    form={form}
                    // disabled={!isEditing}
                    onFinish={handleUpdateInfo}
                  >
                    <Form.Item label="Họ và tên" name="hoTen" required>
                      <Input />
                    </Form.Item>
                    <Form.Item label="Email" name="email" required>
                      <Input disabled />
                    </Form.Item>
                    <Form.Item
                      label="Số điện thoại"
                      name="soDienThoai"
                      required
                    >
                      <Input />
                    </Form.Item>
                    <Form.Item label="Địa chỉ" name="diaChi" required>
                      <Input.TextArea rows={2} />
                    </Form.Item>
                    {/* <Space>
                      <Button
                        type="primary"
                        htmlType="submit"
                        icon={<SaveOutlined />}
                      >
                        Lưu thay đổi
                      </Button>
                      <Button onClick={() => setIsEditing(false)}>Hủy</Button>
                    </Space> */}
                    {isEditing ? (
                      <Space>
                        <Button
                          type="primary"
                          htmlType="submit"
                          icon={<SaveOutlined />}
                        >
                          Lưu thay đổi
                        </Button>
                        <Button onClick={() => setIsEditing(false)}>Hủy</Button>
                      </Space>
                    ) : (
                      <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => setIsEditing(true)}
                      >
                        Bắt đầu chỉnh sửa thông tin
                      </Button>
                    )}
                  </Form>

                  {profile?.hangThanhVien && (
                    <Card
                      className={styles.memberCard}
                      title={
                        <div className={styles.cardTitle}>
                          <GiftOutlined className={styles.giftIcon} />
                          Hạng thành viên
                        </div>
                      }
                    >
                      <div className={styles.cardContent}>
                        <div className={styles.infoRow}>
                          <span className={styles.label}>Hạng hiện tại:</span>
                          <span
                            className={`${styles.rankTag} ${styles.currentRankTag}`}
                          >
                            {profile.hangThanhVien.tenHang}
                          </span>
                        </div>
                        <div className={styles.infoRow}>
                          <span className={styles.label}>Ưu đãi:</span>
                          <span className={styles.discountBadge}>
                            Giảm {profile.hangThanhVien.uuDaiPhanTram}%
                          </span>
                        </div>
                        <div className={styles.infoRow}>
                          <span className={styles.label}>Mô tả:</span>
                          <span>{profile.hangThanhVien.moTa}</span>
                        </div>
                      </div>
                    </Card>
                  )}

                  <Card
                    className={styles.memberCard}
                    title="Tiến trình thăng hạng"
                  >
                    <div className={styles.cardContent}>
                      <div className={styles.infoRow}>
                        <span className={styles.label}>Hạng hiện tại:</span>
                        <span
                          className={`${styles.rankTag} ${styles.currentRankTag}`}
                        >
                          {currentRank?.tenHang}
                        </span>
                      </div>

                      {!isMaxRank ? (
                        <div className={styles.progressSection}>
                          <div className={styles.infoRow}>
                            <span className={styles.label}>
                              Hạng tiếp theo:
                            </span>
                            <span
                              className={`${styles.rankTag} ${styles.nextRankTag}`}
                            >
                              {nextRank.tenHang}
                            </span>
                          </div>

                          <p>
                            Bạn cần thêm:{" "}
                            <span className={styles.moneyNeeded}>
                              {formatCurrency(tienThieu)}
                            </span>{" "}
                            để lên hạng <strong>{nextRank.tenHang}</strong>
                          </p>

                          <div className={styles.progressContainer}>
                            <Progress
                              percent={progressPercent}
                              status="active"
                              strokeColor={{
                                from: "#ff4d4f",
                                to: "#52c41a",
                              }}
                              strokeWidth={24}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className={styles.maxRankMessage}>
                          Bạn đang ở hạng cao nhất:{" "}
                          <span
                            className={`${styles.rankTag} ${styles.maxRankTag}`}
                          >
                            {currentRank?.tenHang}
                          </span>
                        </div>
                      )}
                    </div>
                  </Card>
                </>
              )}

              {activeTab === "orders" && (
                <>
                  <h3 className={styles.tabTitle}>Lịch sử đơn hàng</h3>
                  <Table
                    columns={columns}
                    dataSource={orders}
                    rowKey="maDonHang"
                    pagination={{ pageSize: 5 }}
                    scroll={{ x: 600 }}
                  />
                </>
              )}

              {activeTab === "stats" && (
                <>
                  <h3 className={styles.tabTitle}>Thống kê mua hàng</h3>

                  {/* Biểu đồ số đơn hàng theo tháng */}
                  <Card style={{ marginBottom: 30 }}>
                    <h4>Số lượng đơn hàng theo tháng</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart
                        data={stats}
                        margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => [
                            `${value} đơn`,
                            "Số đơn đã mua",
                          ]}
                        />
                        <Legend />
                        <Line
                          name="Số lượng đơn đã mua"
                          type="monotone"
                          dataKey="soDon"
                          stroke="#a10000"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card>

                  {/* Biểu đồ tổng tiền */}
                  <Card>
                    <h4>Tổng tiền đã mua theo tháng</h4>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart
                        data={stats}
                        margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis tickFormatter={(v) => `${v / 1_000_000}tr`} />
                        <Tooltip
                          formatter={(value) => [
                            formatCurrency(value),
                            "Tổng tiền trong tháng",
                          ]}
                        />
                        <Legend />
                        <Bar
                          dataKey="tongTien"
                          fill="#a10000"
                          name="Tổng tiền trong tháng"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </>
              )}
            </div>
          </Col>
        </Row>
      </div>

      <Drawer
        title={`Chi tiết đơn hàng: ${selectedOrder?.maDonHang || ""}`}
        placement="right"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        width={650}
        className={styles.orderDrawer}
      >
        <OrderDetails order={selectedOrder} />
      </Drawer>

      <Modal
        maskClosable={false}
        title="Đổi mật khẩu"
        open={passwordModal}
        onCancel={() => {
          setPasswordModal(false);
          setActiveTab("info");
        }}
        footer={null}
      >
        <Form
          layout="vertical"
          form={passwordForm}
          onFinish={handleChangePassword}
        >
          <Form.Item
            label="Mật khẩu cũ"
            name="matKhauCu"
            rules={[{ required: true }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            label="Mật khẩu mới"
            name="matKhauMoi"
            rules={[{ required: true }, { min: 6 }]}
          >
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Xác nhận đổi mật khẩu
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default TaiKhoanCuaToi;
