import React, { useEffect, useState } from "react";
import { Card, Row, Col, Typography, Statistic, message } from "antd";
import {
  ShoppingOutlined,
  UserOutlined,
  BookOutlined,
  GiftOutlined,
  DollarOutlined,
  LineChartOutlined,
} from "@ant-design/icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import styles from "./DashboardPage.module.css";
import { apiFetchTongQuat } from "../../services/apiTongQuat";
import { useAuth } from "../../contexts/AuthContext";

const { Title, Text } = Typography;

const DashboardPage = () => {
  const [stats, setStats] = useState({
    donHang: 0,
    nguoiDung: 0,
    baiViet: 0,
    sanPham: 0,
    doanhThuThang: 0,
    doanhThu7Ngay: [],
    truyCap7Ngay: [],
  });
  const { user, isLoggedIn, handleLogout, token } = useAuth();

  // Giả lập API — sau này thay bằng API thật
  const fetchDashboard = async () => {
    try {
      const res = await apiFetchTongQuat("/admin/dashboard", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res?.success) setStats(res.data);
      else message.error("Không thể tải dữ liệu thống kê!");
    } catch (err) {
      message.error("Lỗi khi tải thống kê!");
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const formatCurrency = (n) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(Math.round(Number(n || 0) / 1000) * 1000);

  return (
    <div className={styles.wrapper}>
      <Title level={3}>📊 Thống kê tổng quan</Title>

      {/* Thẻ thống kê tổng */}
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card className={styles.card}>
            <Statistic
              title={<span className={styles.txtLabel}>Đơn hàng</span>}
              value={stats.donHang}
              prefix={<ShoppingOutlined className={styles.iconBlue} />}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className={styles.card}>
            <Statistic
              title={<span className={styles.txtLabel}>Người dùng</span>}
              //   title="Người dùng"
              value={stats.nguoiDung}
              prefix={<UserOutlined className={styles.iconGreen} />}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className={styles.card}>
            <Statistic
              title={<span className={styles.txtLabel}>Bài viết</span>}
              value={stats.baiViet}
              prefix={<BookOutlined className={styles.iconYellow} />}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card className={styles.card}>
            <Statistic
              title={<span className={styles.txtLabel}>Sản phẩm</span>}
              value={stats.sanPham}
              prefix={<GiftOutlined className={styles.iconPurple} />}
            />
          </Card>
        </Col>
      </Row>

      {/* Doanh thu tháng này */}
      <Card className={styles.revenueCard}>
        <div className={styles.revenueHeader}>
          <DollarOutlined className={styles.iconOrange} />
          <Text className={styles.revenueTitle}>Doanh thu tháng này</Text>
        </div>
        <Title level={2} className={styles.revenueValue}>
          {formatCurrency(stats.doanhThuThang)}
        </Title>
      </Card>

      {/* Biểu đồ */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card
            title={
              <>
                <LineChartOutlined /> Doanh thu 7 ngày gần nhất
              </>
            }
          >
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={stats.doanhThu7Ngay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ngay" />
                <YAxis
                  tickFormatter={(value) => {
                    if (value >= 1000000) {
                      return value / 1000000 + "Tr";
                    }
                    return value.toLocaleString("vi-VN");
                  }}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value),
                    "Tổng tiền trong ngày",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="tong"
                  stroke="#a10000"
                  strokeWidth={2}
                  name="Tổng tiền theo ngày"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card
            title={
              <>
                <LineChartOutlined /> Lượt truy cập (7 ngày gần nhất)
              </>
            }
          >
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={stats.truyCap7Ngay}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="ngay" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="luot"
                  stroke="#0088FE"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
