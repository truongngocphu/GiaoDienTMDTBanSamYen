import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  Button,
  Input,
  Select,
  Radio,
  Form,
  Space,
  message,
  Spin,
  Tag,
  Tooltip,
} from "antd";
import styles from "./ThongTinDatHang.module.css";
import PageTitle from "../../components/PageTitle/PageTitle";
import {
  layGioHang,
  apDungVoucher,
  xoaVoucher,
} from "../../services/apiGioHang"; // ✅ thêm api mới
import { getAllMaKhuyenMai } from "../../services/apiMaKhuyenMai";
import { formatCurrency } from "../../utils/scrollUtils";
import { useAuth } from "../../contexts/AuthContext";
import { CopyOutlined, EnvironmentOutlined } from "@ant-design/icons";
import { getAllPhiGiaoHang } from "../../services/apiPhiGiaoHang";
import { taoDonHang } from "../../services/apiDonHang";

const { TextArea } = Input;
const { Option } = Select;

const ThongTinDatHang = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDH, setLoadingDH] = useState(false);
  const [vouchers, setVouchers] = useState([]);
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherCode, setVoucherCode] = useState("");
  const { token, isLoggedIn } = useAuth();
  const [shippingFee, setShippingFee] = useState({ phi: 0, chiTiet: null });
  const [shippingFees, setShippingFees] = useState([]);
  const [form] = Form.useForm();

  const fetchShippingFees = async () => {
    try {
      const res = await getAllPhiGiaoHang();
      if (res.success && res.data) {
        const active = res.data.filter((f) => f.kichHoat === true);
        // Sắp xếp theo điều kiện giảm dần (đơn lớn trước)
        active.sort((a, b) => b.dieuKienApDung - a.dieuKienApDung);
        setShippingFees(active);
      }
    } catch (err) {
      console.error("Lỗi tải phí giao hàng:", err);
    }
  };

  // 🧭 Lấy giỏ hàng
  const fetchCart1 = async () => {
    if (!isLoggedIn || !token) return;
    setLoading(true);
    try {
      const res = await layGioHang(token);
      if (res.success && res.data?.sanPhams) {
        const updated = res.data.sanPhams.map((item) => {
          const giaSauGiam =
            (item.sanPham.giaBan * (100 - (item.sanPham.phanTramGiam || 0))) /
            100;
          return {
            ...item,
            tenSP: item.sanPham.name,
            hinhAnh: item.sanPham.hinhAnh?.[0] || "/no-image.jpg",
            giaBan: item.sanPham.giaBan,
            phanTramGiam: item.sanPham.phanTramGiam || 0,
            tamTinh: Math.round((giaSauGiam * item.soLuong) / 1000) * 1000,
          };
        });
        setCart(updated);

        // ✅ Nếu giỏ có mã giảm giá đang áp dụng, hiển thị lại
        if (res.data.voucher) {
          setAppliedVoucher({
            code: res.data.voucher.tenma,
            giamGia: res.data.voucher.giamGia,
            mota: res.data.voucher.mota,
          });
        } else {
          setAppliedVoucher(null);
        }
      }
    } catch (err) {
      message.error("Không thể tải giỏ hàng!");
    } finally {
      setLoading(false);
    }
  };
  const fetchCart = async () => {
    if (!isLoggedIn || !token) return;
    setLoading(true);
    try {
      const res = await layGioHang(token);
      if (res.success && res.data?.sanPhams) {
        const updated = res.data.sanPhams.map((item) => {
          const giaSauGiam =
            (item.sanPham.giaBan * (100 - (item.sanPham.phanTramGiam || 0))) /
            100;
          return {
            ...item,
            tenSP: item.sanPham.name,
            hinhAnh: item.sanPham.hinhAnh?.[0] || "/no-image.jpg",
            giaBan: item.sanPham.giaBan,
            phanTramGiam: item.sanPham.phanTramGiam || 0,
            tamTinh: Math.round((giaSauGiam * item.soLuong) / 1000) * 1000,
          };
        });
        setCart(updated);

        // ✅ Lưu thông tin mã giảm giá (nếu có)
        if (res.data.voucher) {
          setAppliedVoucher({
            code: res.data.voucher.tenma,
            giamGia: res.data.voucher.giamGia,
            mota: res.data.voucher.mota,
          });
        } else {
          setAppliedVoucher(null);
        }

        // ✅ Thêm phí giao hàng
        setShippingFee({
          phi: res.data.phiGiaoHang || 0,
          chiTiet: res.data.phiChiTiet || null,
        });
      }
    } catch (err) {
      message.error("Không thể tải giỏ hàng!");
    } finally {
      setLoading(false);
    }
  };

  // 🧭 Lấy danh sách mã giảm giá
  const fetchVouchers = async () => {
    try {
      const res = await getAllMaKhuyenMai();
      if (res.success && res.data) {
        const active = res.data.filter((v) => v.kichHoat === true);
        setVouchers(active);
      }
    } catch (err) {
      console.error("Lỗi voucher:", err);
    }
  };

  useEffect(() => {
    fetchCart();
    fetchVouchers();
    fetchShippingFees();
  }, [isLoggedIn]);

  // 💰 Tổng tiền
  //   const tongCong = cart.reduce((sum, item) => sum + item.tamTinh, 0);
  //   const giamGia = appliedVoucher?.giamGia || 0;
  //   const thanhTien = tongCong - giamGia;
  const tongCong = cart.reduce((sum, item) => sum + item.tamTinh, 0);
  const giamGia = appliedVoucher?.giamGia || 0;
  //   const thanhTien = Math.max(0, tongCong - giamGia);
  const thanhTien = Math.max(0, tongCong - giamGia) + (shippingFee.phi || 0);

  // 🧮 Áp dụng mã giảm giá
  const handleApplyVoucher = async () => {
    if (!voucherCode.trim()) return message.warning("Vui lòng nhập mã!");
    try {
      const res = await apDungVoucher({ maCode: voucherCode }, token);
      if (res.success) {
        message.success(res.message || "Áp dụng mã thành công!");
        setAppliedVoucher({
          code: res.data.voucher.tenma,
          loaiGiam: res.data.voucher.loaiGiam,
          giamGia: res.data.giamGia,
          tongSau: res.data.tongSau,
        });
      } else {
        message.error(res.message || "Không thể áp dụng mã!");
      }
    } catch (err) {
      const backendMsg =
        err?.response?.data?.message ||
        err?.data?.message ||
        err?.message ||
        "Đã xảy ra lỗi khi áp dụng mã giảm giá!";
      message.error(backendMsg);
    }
  };

  const handleRemoveVoucher = async () => {
    try {
      const res = await xoaVoucher(token);
      if (res.success) {
        setAppliedVoucher(null);
        setVoucherCode("");
        message.success("Đã xóa mã giảm giá!");
        await fetchCart(); // refresh lại giỏ
      } else {
        message.warning(res.message || "Không thể xóa mã!");
      }
    } catch (err) {
      message.error("Lỗi khi xóa mã!");
    }
  };

  const handleCheckout = async () => {
    try {
      const values = await form.validateFields();

      if (cart.length === 0) {
        return message.warning("Giỏ hàng trống!");
      }

      const thongTinGiaoHang = {
        hoTen: values.hoTen,
        soDienThoai: values.soDienThoai,
        email: values.email,
        diaChi: values.diaChi,
        ghiChu: values.ghiChu || "",
      };

      const data = {
        thongTinGiaoHang,
        phiGiaoHang: shippingFee.phi || 0,
        maKhuyenMai: appliedVoucher?.code || null,
      };

      setLoadingDH(true);
      const res = await taoDonHang(data, token);
      if (res.success) {
        message.success("Đặt hàng thành công! Xác nhận đã gửi qua email.");
        window.dispatchEvent(new Event("cart_updated"));
        form.resetFields();
        setCart([]);
        setAppliedVoucher(null);
        window.location.href = "/my-account";
        window.scrollTo(0, 0);
      } else {
        message.error(res.message || "Không thể đặt hàng!");
      }
    } catch (err) {
      console.error("❌ Lỗi đặt hàng:", err);
      message.error(
        err?.response?.data?.message || err?.message || "Lỗi khi đặt hàng!"
      );
    } finally {
      setLoadingDH(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <PageTitle title={"Thông tin đặt hàng"} />
      <div className={styles.container}>
        <Row gutter={[32, 32]}>
          {/* === CỘT TRÁI === */}
          <Col xs={24} lg={14}>
            <Space direction="vertical" size="large" style={{ width: "100%" }}>
              {/* --- Danh sách sản phẩm --- */}
              <div className={styles.card}>
                <Row className={styles.productHeader} align="middle">
                  <Col span={16}>SẢN PHẨM</Col>
                  <Col span={8} style={{ textAlign: "right" }}>
                    TẠM TÍNH
                  </Col>
                </Row>
                {loading ? (
                  <Spin size="large" style={{ display: "block", margin: 50 }} />
                ) : cart.length > 0 ? (
                  cart.map((item) => (
                    <div className={styles.productItem} key={item.sanPham._id}>
                      <img
                        src={item.hinhAnh}
                        alt={item.tenSP}
                        className={styles.productImage}
                      />
                      <div className={styles.productInfo}>
                        <a href="#">{item.tenSP}</a>
                        <span>Số lượng: {item.soLuong}</span>
                      </div>
                      <span className={styles.productPrice}>
                        {formatCurrency(item.tamTinh)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ textAlign: "center" }}>Giỏ hàng trống.</p>
                )}
              </div>

              {/* --- Form Thông tin --- */}
              <div className={styles.card}>
                <h2 className={styles.cardTitle}>THÔNG TIN THANH TOÁN</h2>
                <Form layout="vertical" form={form}>
                  <Form.Item
                    label="Họ và tên"
                    name="hoTen"
                    rules={[
                      { required: true, message: "Vui lòng nhập họ tên!" },
                    ]}
                  >
                    <Input size="large" placeholder="Nhập họ và tên" />
                  </Form.Item>

                  <Row gutter={16}>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="Số điện thoại"
                        name="soDienThoai"
                        rules={[
                          { required: true, message: "Nhập số điện thoại!" },
                        ]}
                      >
                        <Input size="large" placeholder="Nhập số điện thoại" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                          { required: true, message: "Nhập email!" },
                          { type: "email", message: "Email không hợp lệ!" },
                        ]}
                      >
                        <Input size="large" placeholder="Nhập địa chỉ email" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    label="Địa chỉ chi tiết"
                    name="diaChi"
                    rules={[
                      { required: true, message: "Nhập địa chỉ giao hàng!" },
                    ]}
                  >
                    <Input
                      size="large"
                      placeholder="Số nhà, tên đường, phường/xã..."
                    />
                  </Form.Item>

                  <Form.Item label="Ghi chú đơn hàng (tùy chọn)" name="ghiChu">
                    <TextArea
                      rows={4}
                      placeholder="Ghi chú về thời gian hoặc chỉ dẫn địa điểm giao hàng..."
                    />
                  </Form.Item>
                </Form>
              </div>
            </Space>
          </Col>

          {/* === CỘT PHẢI === */}
          <Col xs={24} lg={10}>
            <div className={`${styles.card} ${styles.summaryCard}`}>
              <h2 className={styles.cardTitle}>ĐƠN HÀNG CỦA BẠN</h2>

              {/* Ô nhập voucher */}
              <div className={styles.voucherBox}>
                <Input
                  placeholder="Nhập mã giảm giá (nếu có)"
                  size="large"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  disabled={!!appliedVoucher}
                />
                <Button
                  type="primary"
                  onClick={handleApplyVoucher}
                  className={styles.applyButton}
                  disabled={!!appliedVoucher}
                  size="large"
                >
                  Áp dụng
                </Button>
              </div>

              {/* Nếu có mã đã áp dụng */}
              {appliedVoucher && (
                <div className={styles.appliedBox}>
                  <Tag color="green">Mã đã áp dụng: {appliedVoucher.code} </Tag>
                  <div>
                    Đơn hàng được giảm:{" "}
                    <strong style={{ color: "red" }}>
                      -{formatCurrency(appliedVoucher.giamGia)}
                    </strong>
                  </div>
                  <Button
                    size="small"
                    type="link"
                    onClick={handleRemoveVoucher}
                    style={{ padding: 0 }}
                  >
                    Xóa mã
                  </Button>
                </div>
              )}

              {/* Danh sách mã gợi ý */}
              <ul className={styles.voucherList}>
                {vouchers.map((v) => (
                  <li key={v._id} className={styles.voucherItem}>
                    <div className={styles.voucherInfo}>
                      <img
                        src="/promotion_used.webp"
                        height={20}
                        alt="km"
                        style={{ marginRight: 8 }}
                      />
                      <strong>{v.tenma}</strong> — {v.mota}
                    </div>
                    <Tooltip color="green" title="Sao chép mã giảm giá">
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        className={styles.copyButton}
                        onClick={() => {
                          navigator.clipboard.writeText(v.tenma);
                          message.success(`Đã sao chép mã "${v.tenma}"`);
                        }}
                      />
                    </Tooltip>
                  </li>
                ))}
              </ul>

              {/* 🚚 Danh sách phí giao hàng */}
              <div className={styles.shippingBox}>
                <h3 className={styles.shippingTitle}>
                  <EnvironmentOutlined
                    style={{ color: "#1890ff", marginRight: 6 }}
                  />
                  Phí giao hàng áp dụng
                </h3>

                {shippingFees.length > 0 ? (
                  <ul className={styles.shippingList}>
                    {shippingFees.map((f) => (
                      <li key={f._id} className={styles.shippingItem}>
                        <div className={styles.shippingInfo}>
                          <strong>{f.name}</strong> —{" "}
                          {f.dieuKienApDung > 0
                            ? `Áp dụng cho đơn từ ${f.dieuKienApDung.toLocaleString()}đ`
                            : "Áp dụng mọi đơn hàng"}
                        </div>
                        <Tag
                          color={f.giaTri === 0 ? "green" : "red"}
                          className={styles.shippingTag}
                        >
                          {f.giaTri === 0
                            ? "Miễn phí"
                            : `${f.giaTri.toLocaleString()}đ`}
                        </Tag>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ color: "#999", fontSize: 13 }}>
                    Không có phí giao hàng nào đang áp dụng.
                  </p>
                )}
              </div>
              <br />

              {/* Tổng kết */}
              <div className={styles.summaryLine}>
                <span>Tạm tính</span>
                <span>{formatCurrency(tongCong)}</span>
              </div>
              {appliedVoucher && (
                <div className={styles.summaryLine}>
                  <span>Giảm giá</span>
                  <span>-{formatCurrency(giamGia)}</span>
                </div>
              )}

              <div className={styles.summaryLine}>
                <span>Phí giao hàng</span>
                <span>
                  {shippingFee.phi > 0 ? (
                    formatCurrency(shippingFee.phi)
                  ) : (
                    <Tag color="green">Miễn phí</Tag>
                  )}
                </span>
              </div>

              {shippingFee.chiTiet && (
                <div className={styles.shippingInfo}>
                  <small>
                    {shippingFee.chiTiet.name} —{" "}
                    {shippingFee.chiTiet.mota ||
                      "Áp dụng tự động theo đơn hàng"}
                  </small>
                </div>
              )}

              <div className={`${styles.summaryLine} ${styles.total}`}>
                <span>Tổng cộng</span>
                <span className={styles.price}>
                  {formatCurrency(thanhTien)}
                </span>
              </div>

              {/* Phương thức thanh toán */}
              <div className={styles.paymentMethods}>
                <Radio.Group defaultValue={1} style={{ width: "100%" }}>
                  <Radio value={1}>Trả tiền mặt khi nhận hàng</Radio>
                  <Radio disabled value={2}>
                    Chuyển khoản ngân hàng (bảo trì)
                  </Radio>
                </Radio.Group>
              </div>

              <Button
                onClick={handleCheckout}
                loading={loadingDH}
                type="primary"
                className={styles.checkoutButton}
              >
                THANH TOÁN
              </Button>
              <p className={styles.termsText}>
                Thông tin của bạn được bảo mật và chỉ dùng để xử lý đơn hàng.
              </p>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ThongTinDatHang;
