import React, { useEffect, useState } from "react";
import { Row, Col, Button, InputNumber, message, Spin } from "antd";
import {
  CloseOutlined,
  ArrowLeftOutlined,
  GiftOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import styles from "./Checkout.module.css";
import { useNavigate } from "react-router-dom";
import { scrollToTop, formatCurrency } from "../../utils/scrollUtils";
import PageTitle from "../../components/PageTitle/PageTitle";
import { getAllMaKhuyenMai } from "../../services/apiMaKhuyenMai";
import { useAuth } from "../../contexts/AuthContext";
import {
  layGioHang,
  capNhatSoLuong,
  xoaKhoiGio,
  xoaTatCa,
} from "../../services/apiGioHang";

const Checkout = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataKM, setDataKM] = useState([]);
  const { isLoggedIn, token } = useAuth();

  // 🧭 Lấy giỏ hàng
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
      } else setCart([]);
    } catch (error) {
      console.error("❌ Lỗi lấy giỏ hàng:", error);
      message.error("Không thể tải giỏ hàng!");
    } finally {
      setLoading(false);
    }
  };

  // 🧭 Lấy khuyến mãi
  const fetchDataVoucher = async () => {
    try {
      const res = await getAllMaKhuyenMai();
      if (res.success && res.data) {
        const active = res.data.filter((item) => item.kichHoat === true);
        setDataKM(active);
      }
    } catch (err) {
      console.log("❌ Lỗi lấy khuyến mãi:", err);
    }
  };

  useEffect(() => {
    fetchCart();
    fetchDataVoucher();
  }, [isLoggedIn]);

  // 🧮 Cập nhật số lượng
  const handleQuantityChange = async (id, newQty) => {
    if (newQty < 1) return;
    try {
      const res = await capNhatSoLuong(
        { sanPhamId: id, soLuong: newQty },
        token
      );
      if (res.success) {
        setCart((prev) =>
          prev.map((item) =>
            item.sanPham._id === id
              ? {
                  ...item,
                  soLuong: newQty,
                  tamTinh:
                    Math.round(
                      (((item.giaBan * (100 - item.phanTramGiam)) / 100) *
                        newQty) /
                        1000
                    ) * 1000,
                }
              : item
          )
        );
        message.success("✅ Đã cập nhật số lượng!");
        window.dispatchEvent(new Event("cart_updated")); // ✅ Thêm dòng này
      } else {
        message.error("❌ Cập nhật thất bại!");
      }
    } catch (err) {
      console.error(err);
      message.error("❌ Lỗi khi cập nhật số lượng!");
    }
  };

  // 🗑 Xóa sản phẩm
  const handleRemoveItem = async (id) => {
    try {
      const res = await xoaKhoiGio(id, token);
      if (res.success) {
        setCart((prev) => prev.filter((item) => item.sanPham._id !== id));
        message.success("🗑 Đã xóa sản phẩm khỏi giỏ!");
        window.dispatchEvent(new Event("cart_updated")); // ✅
      } else {
        message.error("❌ Xóa thất bại!");
      }
    } catch (err) {
      console.error(err);
      message.error("❌ Lỗi khi xóa sản phẩm!");
    }
  };

  // 🧹 Xóa toàn bộ
  const handleClearCart = async () => {
    try {
      const res = await xoaTatCa(token);
      if (res.success) {
        setCart([]);
        message.success("🧹 Đã xóa toàn bộ giỏ hàng!");
        window.dispatchEvent(new Event("cart_updated")); // ✅
      } else {
        message.error("❌ Không thể xóa giỏ hàng!");
      }
    } catch (err) {
      console.error(err);
      message.error("❌ Lỗi khi xóa giỏ hàng!");
    }
  };

  // 💰 Tổng cộng
  const tongCong =
    Math.round(cart.reduce((sum, item) => sum + item.tamTinh, 0) / 1000) * 1000;

  return (
    <div className={styles.wrapper}>
      <PageTitle title="Giỏ hàng của tôi" />
      <div className={styles.container}>
        <Row gutter={[32, 32]}>
          {/* === Cột Trái === */}
          <Col xs={24} lg={16}>
            <div className={styles.card}>
              <Row
                justify="space-between"
                align="middle"
                className={styles.cartHeader}
              >
                <Col span={10}>SẢN PHẨM</Col>
                <Col span={4}>GIÁ</Col>
                <Col span={5}>SỐ LƯỢNG</Col>
                <Col span={5}>TẠM TÍNH</Col>
              </Row>

              <div className={styles.cartList}>
                {loading ? (
                  <Spin size="large" style={{ display: "block", margin: 50 }} />
                ) : cart.length > 0 ? (
                  cart.map((item) => (
                    <Row
                      key={item.sanPham._id}
                      gutter={[16, 16]}
                      className={styles.cartItem}
                      align="middle"
                    >
                      <Col xs={24} md={10}>
                        <div className={styles.productDetails}>
                          <CloseOutlined
                            className={styles.removeIcon}
                            onClick={() => handleRemoveItem(item.sanPham._id)}
                          />
                          <img
                            src={item.hinhAnh}
                            alt={item.tenSP}
                            className={styles.productImage}
                          />
                          <div className={styles.productInfo}>
                            <a href="#">
                              {item.tenSP.length > 60
                                ? item.tenSP.slice(0, 60) + "..."
                                : item.tenSP}
                            </a>
                          </div>
                        </div>
                      </Col>
                      <Col xs={8} md={4}>
                        <span className={styles.price}>
                          {formatCurrency(
                            Math.round(
                              (item.giaBan * (100 - item.phanTramGiam)) /
                                100 /
                                1000
                            ) * 1000
                          )}
                        </span>
                      </Col>
                      <Col xs={8} md={5}>
                        <InputNumber
                          min={1}
                          value={item.soLuong}
                          onChange={(val) =>
                            handleQuantityChange(item.sanPham._id, val)
                          }
                          className={styles.quantityInput}
                        />
                      </Col>
                      <Col xs={8} md={5}>
                        <span className={styles.subtotal}>
                          {formatCurrency(item.tamTinh)}
                        </span>
                      </Col>
                    </Row>
                  ))
                ) : (
                  <p style={{ textAlign: "center", marginTop: 20 }}>
                    🛒 Giỏ hàng trống.
                  </p>
                )}
              </div>

              {cart.length > 0 && (
                <Row
                  justify="space-between"
                  align="middle"
                  className={styles.cartActions}
                >
                  <Col xs={24} md={12}>
                    <Button
                      type="default"
                      icon={<ArrowLeftOutlined />}
                      className={styles.continueButton}
                      onClick={() => {
                        navigate("/cua-hang");
                        scrollToTop();
                      }}
                    >
                      Tiếp tục xem sản phẩm
                    </Button>
                  </Col>
                  <Col xs={24} md={12} style={{ textAlign: "right" }}>
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={handleClearCart}
                    >
                      Xóa toàn bộ
                    </Button>
                  </Col>
                </Row>
              )}
            </div>
          </Col>

          {/* === Cột Phải === */}
          <Col xs={24} lg={8}>
            <div className={`${styles.card} ${styles.summaryCard}`}>
              <h3 className={styles.summaryTitle}>TỔNG CỘNG GIỎ HÀNG</h3>
              <div className={styles.summaryLine}>
                <span>Tạm tính</span>
                <span>{formatCurrency(tongCong)}</span>
              </div>
              <div className={`${styles.summaryLine} ${styles.total}`}>
                <span>Tổng</span>
                <span style={{ color: "red" }}>{formatCurrency(tongCong)}</span>
              </div>

              <Button
                type="primary"
                className={styles.checkoutButton}
                onClick={() => {
                  if (cart.length === 0)
                    return message.warning("Giỏ hàng trống!");
                  navigate("/dat-hang");
                  scrollToTop();
                }}
              >
                TIẾN HÀNH THANH TOÁN
              </Button>

              <div className={styles.promoBox}>
                <div className={styles.promoTitle}>
                  <GiftOutlined /> Khuyến mãi được áp dụng
                </div>
                <ul className={styles.promoList}>
                  {dataKM.map((promo) => (
                    <li key={promo?._id}>
                      <img
                        src="/promotion_used.webp"
                        height={25}
                        alt="km"
                        style={{ marginRight: 8 }}
                      />
                      <div className={styles.promoText}>
                        <strong>{promo?.mota}</strong>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default Checkout;
