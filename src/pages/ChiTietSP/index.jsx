import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Row,
  Col,
  Button,
  Badge,
  InputNumber,
  Tabs,
  Rate,
  Progress,
  Avatar,
  Form, // <-- THÊM MỚI
  Input,
  message,
  Skeleton,
  notification, // <-- THÊM MỚI
} from "antd";
import {
  ShoppingCartOutlined,
  GiftOutlined,
  DownOutlined,
  // --- THAY ĐỔI ICON DỊCH VỤ ---
  SwapOutlined, // (Cho Đổi trả)
  SafetyCertificateOutlined, // (Cho Miễn phí 100%)
  CarOutlined,
  InfoCircleOutlined,
  StarFilled, // (Cho Miễn phí vận chuyển)
} from "@ant-design/icons";
import styles from "./ChiTietSP.module.css";
import SPNoiBat from "../../components/SPNoiBat/SPNoiBat";
import PageTitle from "../../components/PageTitle/PageTitle";
import { useLocation, useParams } from "react-router-dom";
import { getAllSanPham, getSanPhamById } from "../../services/apiSanPham";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";
import { formatCurrency, scrollToTop } from "../../utils/scrollUtils";
import { getAllMaKhuyenMai } from "../../services/apiMaKhuyenMai";
import { useAuth } from "../../contexts/AuthContext";
import {
  createDanhGia,
  getDanhGiaTheoSanPham,
  getTrungBinhSao,
} from "../../services/apiDanhGia";
import { themVaoGio } from "../../services/apiGioHang";

import { uploadSliderImgs } from "../../services/uploadAPI";

import {
  CKEditor,
  ClassicEditor,
} from "../../components/CKEditor/EditorCustom.js";

const { TabPane } = Tabs;

const ProductGallery = ({ dataMotSP }) => {
  const [currentImage, setCurrentImage] = useState(0);
  const mainSliderRef = useRef(null);
  const thumbSliderRef = useRef(null);

  if (!dataMotSP?.hinhAnh?.length) return null;

  const mainSettings = {
    asNavFor: thumbSliderRef.current,
    ref: mainSliderRef,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    fade: true,
    adaptiveHeight: true,
    autoplay: true, // ✅ tự động chạy
    autoplaySpeed: 3000, // ✅ 4 giây mỗi ảnh
    pauseOnHover: true, // ✅ dừng khi rê chuột
    infinite: true, // ✅ chạy vòng lặp
    speed: 700,
  };

  const thumbSettings = {
    asNavFor: mainSliderRef.current,
    ref: thumbSliderRef,
    slidesToShow: Math.min(dataMotSP.hinhAnh.length, 5),
    swipeToSlide: true,
    focusOnSelect: true,
    centerMode: false,
    arrows: true,
    dots: false,
    afterChange: (index) => setCurrentImage(index),
    responsive: [
      {
        breakpoint: 768,
        settings: { slidesToShow: 4 },
      },
      {
        breakpoint: 480,
        settings: { slidesToShow: 3 },
      },
    ],
  };

  return (
    <div className={styles.galleryWrapper}>
      {/* Ảnh chính */}
      <Badge.Ribbon
        text={`-${dataMotSP?.phanTramGiam || 0}%`}
        color="#E73030"
        className={styles.discountBadge}
        style={dataMotSP?.phanTramGiam === 0 ? { display: "none" } : {}}
      >
        <div className={styles.mainImageWrapper}>
          <Slider {...mainSettings}>
            {dataMotSP?.hinhAnh.map((img, idx) => (
              <div key={idx} className={styles.mainImageSlide}>
                <img src={img} alt={`image ${idx + 1}`} />
              </div>
            ))}
          </Slider>
        </div>
      </Badge.Ribbon>

      {/* Thumbnails */}
      <div className={styles.thumbnailWrapper}>
        <Slider {...thumbSettings}>
          {dataMotSP?.hinhAnh.map((img, idx) => (
            <div key={idx} className={styles.thumbItem}>
              <img
                src={img}
                alt={`thumbnail ${idx + 1}`}
                className={`${styles.thumbImg} ${
                  currentImage === idx ? styles.activeThumb : ""
                }`}
                onClick={() => {
                  setCurrentImage(idx);
                  mainSliderRef.current?.slickGoTo(idx);
                }}
              />
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

const DescriptionTabs1 = ({ dataMotSP }) => {
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(400);
  const isMobile = window.innerWidth <= 768;

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [dataMotSP]);

  return (
    <div className={styles.descriptionWrapper}>
      <Tabs
        className={styles.descriptionTabs}
        tabPosition={isMobile ? "top" : "left"} // 👈 Tự động đổi vị trí tab
      >
        <TabPane tab="Mô tả sản phẩm" key="1">
          <div className={styles.tabContent}>
            <h3>{dataMotSP?.name}</h3>

            <div
              ref={contentRef}
              className={styles.expandableContent}
              style={{
                maxHeight: isDescExpanded ? contentHeight : 600,
                transition: "max-height 0.8s ease",
              }}
              dangerouslySetInnerHTML={{
                __html:
                  dataMotSP?.moTaChiTiet || "<p>Đang cập nhật nội dung...</p>",
              }}
            />

            <div style={{ textAlign: "center" }}>
              <Button
                className={styles.expandButton}
                onClick={() => {
                  setIsDescExpanded(!isDescExpanded);
                  {
                    isDescExpanded ? scrollToTop() : "";
                  }
                }}
                icon={<DownOutlined />}
              >
                {isDescExpanded ? "Thu gọn nội dung" : "Xem thêm nội dung"}
              </Button>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </div>
  );
};
const DescriptionTabs = ({ dataMotSP }) => {
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0); // ← Đổi từ 400 → 0
  const isMobile = window.innerWidth <= 768;

  useEffect(() => {
    if (contentRef.current) {
      // ✅ Đo chiều cao thực của nội dung
      const actualHeight = contentRef.current.scrollHeight;
      setContentHeight(actualHeight);
    }
  }, [dataMotSP, isDescExpanded]); // ← Thêm isDescExpanded vào dependency

  return (
    <div className={styles.descriptionWrapper}>
      <Tabs
        className={styles.descriptionTabs}
        tabPosition={isMobile ? "top" : "left"}
      >
        <TabPane tab="Mô tả sản phẩm" key="1">
          <div className={styles.tabContent}>
            <h3>{dataMotSP?.name}</h3>

            <div
              ref={contentRef}
              className={`${styles.expandableContent} ${
                isDescExpanded ? styles.expanded : ""
              }`}
              style={{
                maxHeight: isDescExpanded ? `${contentHeight}px` : "600px", // ← FIX
                overflow: isDescExpanded ? "visible" : "hidden", // ← FIX
              }}
              dangerouslySetInnerHTML={{
                __html:
                  dataMotSP?.moTaChiTiet || "<p>Đang cập nhật nội dung...</p>",
              }}
            />

            {/* ✅ CHỈ HIỂN THỊ NÚT NẾU NỘI DUNG DÀI HƠN 600px */}
            {contentHeight > 600 && (
              <div style={{ textAlign: "center" }}>
                <Button
                  className={styles.expandButton}
                  onClick={() => {
                    setIsDescExpanded(!isDescExpanded);
                    if (isDescExpanded) {
                      scrollToTop(); // Thu gọn thì scroll lên
                    }
                  }}
                  icon={<DownOutlined />}
                >
                  {isDescExpanded ? "Thu gọn nội dung" : "Xem thêm nội dung"}
                </Button>
              </div>
            )}
          </div>
        </TabPane>
      </Tabs>
    </div>
  );
};

const ReviewSection = ({ dataMotSP, user, isLoggedIn }) => {
  const [form] = Form.useForm();
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [ratingStats, setRatingStats] = useState({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  });
  const [loadingReview, setLoadingReview] = useState(false);
  const [moTa, setMoTa] = useState("");

  const REVIEWS_PER_PAGE = 5;
  const [visibleReviewsCount, setVisibleReviewsCount] =
    useState(REVIEWS_PER_PAGE);

  // --- LOGIC CKEDITOR (Giữ nguyên) ---
  const [editorImages, setEditorImages] = useState([]);
  const uploadingRef = useRef(false);
  class MyUploadAdapter {
    constructor(loader, setEditorImages) {
      this.loader = loader;
      this.setEditorImages = setEditorImages;
    }
    upload() {
      return this.loader.file.then(
        (file) =>
          new Promise(async (resolve, reject) => {
            uploadingRef.current = true;
            try {
              const uploadRes = await uploadSliderImgs([file]);
              if (uploadRes.data && uploadRes.data.length > 0) {
                const imageUrl = uploadRes.data[0].url;
                this.setEditorImages((prev) => [...prev, imageUrl]);
                resolve({ default: imageUrl });
              } else {
                reject("Upload failed");
              }
            } catch (error) {
              message.error("Không thể upload ảnh vào editor");
              reject(error);
            } finally {
              uploadingRef.current = false;
            }
          })
      );
    }
    abort() {
      uploadingRef.current = false;
    }
  }

  function MyCustomUploadAdapterPlugin(editor) {
    editor.plugins.get("FileRepository").createUploadAdapter = (loader) => {
      return new MyUploadAdapter(loader, setEditorImages);
    };
  }
  // --- HẾT LOGIC CKEDITOR ---

  const fetchDanhGia = useCallback(async () => {
    if (!dataMotSP?._id) return;
    setLoadingReview(true);
    try {
      const res = await getDanhGiaTheoSanPham(dataMotSP._id);

      if (res?.success && Array.isArray(res.data)) {
        const data = res.data;
        setReviews(data);

        // Chỉ tính toán khi có đánh giá
        if (data.length > 0) {
          // Tính điểm trung bình
          const totalStars = data.reduce((sum, r) => sum + (r.sao || 0), 0);
          const avg = (totalStars / data.length).toFixed(1);
          setAvgRating(Number(avg)); // Chuyển sang Number

          // Phân bố sao
          const stats = [1, 2, 3, 4, 5].reduce((acc, s) => {
            acc[s] =
              (data.filter((r) => r.sao === s).length / data.length) * 100;
            return acc;
          }, {});
          setRatingStats(stats);
        } else {
          // Nếu không có đánh giá, reset tất cả về 0
          setAvgRating(0);
          setRatingStats({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
        }
      } else {
        // Nếu API lỗi hoặc data không phải mảng, cũng reset
        setReviews([]);
        setAvgRating(0);
        setRatingStats({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
      }
    } catch (error) {
      console.error(error);
      message.error("Không thể tải đánh giá sản phẩm!");
    } finally {
      setLoadingReview(false);
      setVisibleReviewsCount(REVIEWS_PER_PAGE);
    }
  }, [dataMotSP?._id]);

  useEffect(() => {
    fetchDanhGia();
  }, [fetchDanhGia]);

  const handleSubmitReview = async (values) => {
    if (!isLoggedIn)
      return message.warning("Vui lòng đăng nhập để gửi đánh giá!");
    try {
      const res = await createDanhGia({
        sanPham: dataMotSP._id,
        nguoiDanhGia: user._id || user.id,
        sao: values.rating,
        binhLuan: moTa,
      });
      if (res.success) {
        message.success("Cảm ơn bạn đã gửi đánh giá!");
        form.resetFields();
        fetchDanhGia(); // Tải lại danh sách đánh giá
        setMoTa(null);
      }
    } catch (error) {
      message.error("Không thể gửi đánh giá!");
    }
  };

  const handleSeeMore = () => {
    setVisibleReviewsCount((prevCount) => prevCount + REVIEWS_PER_PAGE);
  };

  return (
    <div className={styles.reviewWrapper}>
      <span className={styles.sectionTitle}>Đánh giá sản phẩm</span>
      <br />
      {/* Tổng quan đánh giá */}
      <div className={styles.reviewSummary}>
        <Row gutter={[32, 24]} align="middle">
          <Col xs={24} md={8} className={styles.summaryLeft}>
            <span className={styles.averageRating}>{avgRating.toFixed(1)}</span>
            <span className={styles.totalRating}> / 5</span>
            <Rate disabled value={avgRating} allowHalf />
            <p>({reviews.length} đánh giá)</p>
          </Col>

          <Col xs={24} md={16} className={styles.summaryRight}>
            {/* ✅ THÊM (star, index) VÀO HÀM MAP */}
            {[5, 4, 3, 2, 1].map((star, index) => (
              <div
                key={star}
                className={styles.progressItem}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className={styles.progressLabel}>
                  <span>{star}</span>
                  <StarFilled />
                </div>

                {/* Phần Progress giữ nguyên */}
                <Progress
                  percent={Math.round(ratingStats[star] || 0)}
                  showInfo={false}
                  strokeColor="#fadb14"
                  strokeWidth={10}
                  strokeLinecap="round"
                />
                <span className={styles.progressPercent}>
                  {Math.round(ratingStats[star] || 0)}%
                </span>
              </div>
            ))}
          </Col>
        </Row>
      </div>

      {/* Form đánh giá */}
      <div className={styles.reviewForm}>
        <h3 className={styles.reviewFormTitle}>Viết đánh giá của bạn</h3>
        <Form form={form} layout="vertical" onFinish={handleSubmitReview}>
          <Form.Item
            name="rating"
            label={<span style={{ fontSize: 20 }}>Chọn sao đi nè</span>}
            rules={[{ required: true, message: "Vui lòng chọn số sao!" }]}
          >
            <Rate />
          </Form.Item>
          {/* <Form.Item
            name="comment"
            rules={[{ required: true, message: "Vui lòng nhập nội dung!" }]}
          >
            <Input.TextArea rows={4} placeholder="Nhận xét của bạn..." />
          </Form.Item> */}
          <Form.Item
            name="comment" // 👈 Giữ name để form.setFieldsValue hoạt động
            label={<span style={{ fontSize: 20 }}>Nhập nội dung đánh giá</span>}
            rules={[
              { required: true, message: "Vui lòng Nhập nội dung đánh giá!" },
            ]}
          >
            <CKEditor
              editor={ClassicEditor}
              config={{ extraPlugins: [MyCustomUploadAdapterPlugin] }}
              data={moTa} // 👈 Dùng state
              onChange={(event, editor) => setMoTa(editor.getData())} // 👈 Cập nhật state
            />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loadingReview}
              className={styles.submitReviewButton}
            >
              Gửi đánh giá
            </Button>
          </Form.Item>
        </Form>
      </div>

      {/* Danh sách đánh giá */}
      <div className={styles.reviewList}>
        {loadingReview ? (
          <Skeleton active paragraph={{ rows: 3 }} />
        ) : reviews.length > 0 ? (
          <>
            {/* ✅ Dùng .slice() để chỉ render số lượng cần thiết */}
            {reviews.slice(0, visibleReviewsCount).map((r, index) => (
              <div
                key={r._id}
                className={styles.reviewItem}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={styles.reviewHeader}>
                  <Avatar
                    src={r.nguoiDanhGia?.avatar || ""}
                    alt={r.nguoiDanhGia?.hoTen || "Ẩn danh"}
                    size={40}
                  />
                  <div className={styles.reviewAuthorInfo}>
                    <span className={styles.reviewAuthorName}>
                      {r.nguoiDanhGia?.hoTen || "Ẩn danh"}
                    </span>
                    <span className={styles.reviewDate}>
                      {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>
                </div>
                <div className={styles.reviewContent}>
                  <Rate disabled defaultValue={r.sao} />
                  {/* <p>{r.binhLuan}</p> */}
                  <p dangerouslySetInnerHTML={{ __html: r.binhLuan }} />
                </div>
              </div>
            ))}

            {/* ✅ Thêm nút "Xem thêm" */}
            {visibleReviewsCount < reviews.length && (
              <div className={styles.reviewFooter}>
                <Button
                  className={styles.seeMoreButton}
                  onClick={handleSeeMore}
                  loading={loadingReview}
                >
                  Xem thêm &nbsp;
                  {Math.min(
                    REVIEWS_PER_PAGE,
                    reviews.length - visibleReviewsCount
                  )}
                  &nbsp; đánh giá
                </Button>
              </div>
            )}
          </>
        ) : (
          <p className={styles.noReviewText}>
            Chưa có đánh giá nào cho sản phẩm này.
          </p>
        )}
      </div>
    </div>
  );
};

// --- Component chính ---
const ChiTietSP = () => {
  const { categorycon, slugId } = useParams();

  const idLoaiSPCon = categorycon ? categorycon.split("-").pop() : null;
  const idSP = slugId ? slugId.split("-").pop() : null;
  const [dataMotSP, setDataMotSP] = useState(null);
  const [loadingMotSP, setLoadingMotSP] = useState(false);
  const [dataKM, setDataKM] = useState([]);

  const { user, isLoggedIn, handleLogout, token } = useAuth();

  const [dataSPLienQuan, setDataSPLienQuan] = useState([]);
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const fetchMotSP = async () => {
    try {
      setLoadingMotSP(true);
      const res = await getSanPhamById(idSP);
      if (res.success && res.data) {
        setDataMotSP(res.data);
      }
    } catch (error) {
      console.log("lỗi: ", error);
    } finally {
      setLoadingMotSP(false);
    }
  };

  const fetchDataVoucher = async () => {
    try {
      const res = await getAllMaKhuyenMai(idSP);
      if (res.success && res.data) {
        const filer = res.data.filter((item) => item.kichHoat === true);
        setDataKM(filer);
      }
    } catch (error) {
      console.log("lỗi: ", error);
    } finally {
    }
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);

    const params = {
      page: 1,
      limit: 9999,
      maLSPCon: idLoaiSPCon,
      hienThi: true, // Chỉ lấy SP đang hiển thị
    };

    try {
      const res = await getAllSanPham(params);
      if (res.success) {
        setDataSPLienQuan(res.data);
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách sản phẩm!");
    } finally {
      setLoading(false);
    }
  }, [idLoaiSPCon]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchDataVoucher();
  }, []);

  useEffect(() => {
    if (idSP) {
      fetchMotSP();
    }
  }, [idSP]);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      return message.warning("Vui lòng đăng nhập để thêm sản phẩm!");
    }

    try {
      const payload = {
        sanPhamId: dataMotSP?._id,
        soLuong: quantity,
      };
      const res = await themVaoGio(payload, token);
      if (res.success) {
        notification.success({
          message: "🎉 Thêm sản phẩm thành công!",
          description: `${dataMotSP?.name} với số lượng ${quantity} sản phẩm đã được thêm vào giỏ hàng của bạn.`,
          placement: "topLeft",
          duration: 3,
        });
        // message.success("Đã thêm sản phẩm vào giỏ hàng!");
        // Có thể dispatch event để header cập nhật số lượng
        window.dispatchEvent(new Event("cart_updated"));
      } else {
        message.error("Thêm vào giỏ thất bại!");
      }
    } catch (err) {
      message.error("Lỗi khi thêm vào giỏ hàng!");
    }
  };

  // --- (Component ProductInfo đã SỬA) ---
  const ProductInfo = () => (
    <div className={styles.infoWrapper}>
      <h1 className={styles.productTitle}>{dataMotSP?.name}</h1>
      {/* Thông tin meta - ĐÃ SỬA THÀNH 4 MỤC */}
      <div className={styles.metaInfo}>
        <span>
          Thương hiệu: <a href="#">{dataMotSP?.thuongHieu?.name}</a>
        </span>
        <span>
          Tình trạng:
          {dataMotSP?.soLuongTon > 0 ? (
            <span className={styles.inConHang}> Còn hàng</span>
          ) : (
            <span className={styles.inStock}> Hết hàng</span>
          )}
        </span>
        <span>
          Kích thước: <a href="#">{dataMotSP?.kichThuoc}</a>
        </span>
        <span>
          Trọng lượng: <a href="#">{dataMotSP?.trongLuong}</a>
        </span>
      </div>
      {/* Giá */}
      <div className={styles.priceBox}>
        {dataMotSP?.phanTramGiam > 0 ? (
          <>
            <span className={styles.oldPrice}>
              {formatCurrency(dataMotSP?.giaBan)}
            </span>
            <span className={styles.newPrice}>
              {formatCurrency(
                dataMotSP?.giaBan -
                  (dataMotSP?.giaBan * dataMotSP.phanTramGiam) / 100
              )}
            </span>
            <span className={styles.savePrice}>
              Tiết kiệm:{" "}
              {formatCurrency(
                dataMotSP?.giaBan -
                  (dataMotSP?.giaBan -
                    (dataMotSP?.giaBan * dataMotSP.phanTramGiam) / 100)
              )}
            </span>
          </>
        ) : (
          <>
            <span className={styles.newPrice}>
              {formatCurrency(dataMotSP?.giaBan)}
            </span>
          </>
        )}
      </div>
      {/* Mô tả ngắn */}
      {/* <div
        className={styles.descriptionBox}
        dangerouslySetInnerHTML={{ __html: dataMotSP?.moTaNgan }}
      /> */}

      {/* Công dụng sản phẩm */}
      {dataMotSP?.congDungSP?.length > 0 && (
        <div className={styles.congDungBox}>
          <span className={styles.congDungTitle}>💊 Công dụng nổi bật</span>
          <ul className={styles.congDungList}>
            {dataMotSP.congDungSP.map((cd) => (
              <li key={cd._id} className={styles.congDungItem}>
                <span className={styles.icon}>✔</span>
                <span>{cd.name}</span>
              </li>
            ))}
          </ul>

          {/* Khuyến mãi */}
          <div className={styles.promoBox}>
            <div className={styles.promoTitle}>
              <GiftOutlined /> Khuyến mãi được áp dụng
            </div>
            <ul className={styles.promoList}>
              {dataKM?.map((item, index) => (
                <li key={index}>{item.mota}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Khuyến mãi */}
      {/* <div className={styles.promoBox}>
        <div className={styles.promoTitle}>
          <GiftOutlined /> Khuyến mãi được áp dụng
        </div>
        <ul>
          <li>Nhập mã KDIA100 giảm ngay 5%...</li>
          <li>Nhập mã KDIA120 giảm ngay 120K...</li>
        </ul>
      </div> */}
      {/* Nút hành động */}
      <div className={styles.actionBox}>
        <InputNumber
          min={1}
          max={999}
          defaultValue={1}
          size="large"
          className={styles.quantityInput}
          value={quantity}
          onChange={(value) => setQuantity(value)}
        />
        <Button
          type="primary"
          size="large"
          icon={<ShoppingCartOutlined />}
          className={styles.buyButton}
          onClick={() => {
            isLoggedIn
              ? handleAddToCart()
              : message.warning("Đăng nhập để thêm vào giỏ hàng");
          }}
        >
          THÊM VÀO GIỎ HÀNG
        </Button>
      </div>
      {/* 3 Cam kết - ĐÃ SỬA LẠI CHO GIỐNG ẢNH */}
      <Row gutter={[16, 16]} className={styles.serviceBar}>
        <Col xs={24} md={8}>
          <div className={styles.serviceItem}>
            <SwapOutlined /> Đổi trả trong 30 ngày
          </div>
        </Col>
        <Col xs={24} md={8}>
          <div className={styles.serviceItem}>
            <SafetyCertificateOutlined /> Miễn phí 100% đổi sản phẩm
          </div>
        </Col>
        <Col xs={24} md={8}>
          <div className={styles.serviceItem}>
            <CarOutlined /> Miễn phí vận chuyển
          </div>
        </Col>
      </Row>
    </div>
  );

  // --- Render Component Chính ---
  return (
    <div className={styles.wrapper}>
      <PageTitle
        title={
          dataMotSP
            ? `${dataMotSP?.loaiSanPhamCon?.name} | ${dataMotSP?.name} – Cửa hàng Liên Hoàng Gia`
            : "Đang tải sản phẩm..."
        }
      />
      <div className={styles.container}>
        {/* ... (Breadcrumbs) ... */}
        <div className={styles.breadcrumbs}>
          <a href="/">Trang chủ</a> / <a href="/cua-hang">Cửa hàng</a> /{" "}
          {dataMotSP?.loaiSanPhamCon?.name} / {dataMotSP?.name}
        </div>

        {/* --- Card 1: Thông tin SP --- */}
        <div className={styles.card}>
          {loadingMotSP ? (
            // 🦴 Hiệu ứng Skeleton khi đang tải
            <Row gutter={[32, 32]}>
              <Col xs={24} lg={10}>
                <Skeleton.Image
                  active
                  style={{ width: 500, height: 400, borderRadius: 8 }}
                />
                <div style={{ marginTop: 12 }}>
                  <Skeleton.Input
                    active
                    size="small"
                    style={{ width: "60%" }}
                  />
                </div>
              </Col>
              <Col xs={24} lg={14}>
                <Skeleton active paragraph={{ rows: 8 }} />
              </Col>
            </Row>
          ) : (
            <Row gutter={[32, 32]}>
              <Col xs={24} lg={10}>
                <ProductGallery dataMotSP={dataMotSP} />
              </Col>
              <Col xs={24} lg={14}>
                <ProductInfo />
              </Col>
            </Row>
          )}
        </div>

        {/* --- Card 2: Mô tả --- */}
        <div className={styles.card}>
          {loadingMotSP ? (
            <Skeleton active paragraph={{ rows: 6 }} />
          ) : (
            <DescriptionTabs dataMotSP={dataMotSP} />
          )}
        </div>

        {/* --- Card 3: Đánh giá --- */}
        <div className={styles.card}>
          {loadingMotSP ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : (
            <ReviewSection
              dataMotSP={dataMotSP}
              user={user}
              isLoggedIn={isLoggedIn}
            />
          )}
        </div>
      </div>

      <SPNoiBat products={dataSPLienQuan} title={"Sản phẩm liên quan"} />
    </div>
  );
};

export default ChiTietSP;
