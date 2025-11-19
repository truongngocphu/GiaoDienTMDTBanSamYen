import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Skeleton, message, Avatar, Tag } from "antd";
import {
  FacebookOutlined,
  TwitterOutlined,
  LinkedinOutlined,
} from "@ant-design/icons";
import styles from "./ChiTietBV.module.css";

// --- Imports cho Swiper ---
// (Bạn phải chạy 'npm install swiper' trước)
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

// --- Import API ---
import { getMotBaiViet, getAllBaiViet } from "../../services/apiBaiViet";
import { convertToSlug } from "../../utils/scrollUtils";

// Mảng màu cho Tags
const tagColors = [
  "magenta",
  "red",
  "volcano",
  "orange",
  "gold",
  "lime",
  "green",
  "cyan",
  "blue",
  "purple",
];
const getTagColor = (index) => tagColors[index % tagColors.length];

// ===================================
// COMPONENT CON
// ===================================

/**
 * Card cho Bài Viết Liên Quan (Trong Slider)
 */
const RelatedPostCard = ({ post }) => (
  <Link
    to={`/bai-viet-hay/${convertToSlug(post.title)}-${post.maBV}`}
    className={styles.relatedCard}
  >
    <div className={styles.relatedCardImage}>
      <img
        src={post.anhBia || "https://placehold.co/300x200/eee/aaa?text=Anh"}
        alt={post.title}
        onError={(e) => {
          e.target.src = "https://placehold.co/300x200/eee/aaa?text=Loi+Anh";
        }}
      />
    </div>
    <div className={styles.relatedCardContent}>
      <h4 className={styles.relatedCardTitle}>{post.title}</h4>
    </div>
  </Link>
);

// ===================================
// COMPONENT CHÍNH
// ===================================
const ChiTietBV = () => {
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRelated, setLoadingRelated] = useState(true);

  // Lấy ID từ URL (sử dụng logic slug của bạn)
  const { bvId } = useParams();
  const id = bvId ? bvId.split("-").pop() : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    const fetchPost = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadingRelated(true);
      setPost(null);
      setRelatedPosts([]);

      try {
        const res = await getMotBaiViet(id, null);
        if (res.success) {
          setPost(res.data);
          // Lấy bài viết liên quan
          if (res.data.theLoai?._id) {
            await fetchRelatedPosts(res.data.theLoai._id, id);
          } else {
            setLoadingRelated(false);
          }
        } else {
          message.error(res.message || "Không tìm thấy bài viết.");
        }
      } catch (error) {
        message.error("Lỗi khi tải bài viết.");
      } finally {
        setLoading(false);
      }
    };

    const fetchRelatedPosts = async (categoryId, currentPostId) => {
      try {
        const params = {
          theLoai: categoryId,
          status: true,
          limit: 7,
        };
        const res = await getAllBaiViet(params, null);
        if (res.success) {
          const filteredPosts = res.data
            .filter((p) => p._id !== currentPostId)
            .slice(0, 6);
          setRelatedPosts(filteredPosts);
        }
      } catch (error) {
        console.error("Lỗi tải bài viết liên quan:", error);
      } finally {
        setLoadingRelated(false);
      }
    };

    fetchPost();
  }, [id]);

  if (!post) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <h2>404</h2>
          <p>Không tìm thấy bài viết bạn yêu cầu.</p>
          <Link to="/bai-viet-hay">Quay lại danh sách</Link>
        </div>
      </div>
    );
  }

  // === Render bài viết ===
  return (
    <div className={styles.container}>
      {/* === LAYOUT 2 CỘT === */}
      <div className={styles.mainLayout}>
        {/* === 1. CỘT NỘI DUNG CHÍNH === */}
        <main className={styles.contentCol}>
          {/* Breadcrumb (ví dụ) */}
          <nav className={styles.breadcrumb}>
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/bai-viet-hay">Bài viết</Link>
            <span>/</span>
            {post.theLoai && (
              <>
                <Link to={`/bai-viet-hay?theLoai=${post.theLoai._id}`}>
                  {post.theLoai.ten}
                </Link>
                <span>/</span>
              </>
            )}
            <span>{post.title}</span>
          </nav>

          {/* Tiêu đề */}
          <h1 className={styles.postTitle}>{post.title}</h1>

          {/* Mô tả ngắn (User request) */}
          {post.moTaNgan && (
            <p className={styles.shortDescription}>{post.moTaNgan}</p>
          )}

          {/* Meta header (Tác giả + Ngày) */}
          <div className={styles.metaHeader}>
            <Avatar
              size="large"
              src={
                post.nguoiTao?.avatar ||
                "https://placehold.co/40x40/eee/aaa?text=User"
              }
            />
            <div className={styles.metaInfo}>
              <span className={styles.metaAuthor}>
                {post.nguoiTao?.hoTen || "Tác giả"}
              </span>
              <span className={styles.metaDate}>
                Đăng ngày {new Date(post.ngayDang).toLocaleDateString("vi-VN")}
              </span>
            </div>
          </div>

          {/* Ảnh bìa */}
          <img
            className={styles.coverImage}
            src={
              post.anhBia ||
              "https://placehold.co/1200x600/333/555?text=Anh+Bia"
            }
            alt={post.title}
          />

          {/* Nội dung chính */}
          <article
            className={styles.articleBody}
            dangerouslySetInnerHTML={{ __html: post.noiDungChinh }}
          />

          {/* Tags (Cuối bài) */}
          {post.tags && post.tags.length > 0 && (
            <footer className={styles.tagsSection}>
              <span className={styles.tagsLabel}>Tags:</span>
              <div className={styles.tagsContainer}>
                {post.tags.map((tag, index) => (
                  <Link to={`/bai-viet-hay?tag=${tag}`} key={index}>
                    <Tag color={getTagColor(index)}>{tag}</Tag>
                  </Link>
                ))}
              </div>
            </footer>
          )}
        </main>

        {/* === 2. CỘT SIDEBAR === */}
        <aside className={styles.sidebarCol}>
          <div className={styles.sidebarSticky}>
            {/* Box Tác giả */}
            <div className={styles.sidebarBox}>
              <h3 className={styles.sidebarTitle}>Tác giả</h3>
              <div className={styles.authorBox}>
                <Avatar
                  size={80}
                  src={
                    post.nguoiTao?.avatar ||
                    "https://placehold.co/80x80/eee/aaa?text=User"
                  }
                />
                <span className={styles.authorName}>
                  {post.nguoiTao?.hoTen || "Tác giả"}
                </span>
                <span className={styles.authorRole}>
                  {post.nguoiTao?.vaiTro === "admin"
                    ? "Quản trị viên"
                    : "Người đóng góp"}
                </span>
                {/* (Bạn có thể thêm mô tả tác giả ở đây nếu có) */}
              </div>
            </div>

            {/* Box Chia sẻ */}
            <div className={styles.sidebarBox}>
              <h3 className={styles.sidebarTitle}>Chia sẻ bài viết</h3>
              <div className={styles.shareBox}>
                {/* (Các link này cần được cập nhật động bằng URL) */}
                <a
                  href="#"
                  className={styles.shareIcon}
                  style={{ color: "#1877F2" }}
                >
                  <FacebookOutlined />
                </a>
                <a
                  href="#"
                  className={styles.shareIcon}
                  style={{ color: "#1DA1F2" }}
                >
                  <TwitterOutlined />
                </a>
                <a
                  href="#"
                  className={styles.shareIcon}
                  style={{ color: "#0A66C2" }}
                >
                  <LinkedinOutlined />
                </a>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* === 3. BÀI VIẾT LIÊN QUAN (Slider) === */}
      <section className={styles.relatedSection}>
        <h2 className={styles.relatedTitle}>Bài viết liên quan</h2>

        {loadingRelated ? (
          <span>???</span>
        ) : (
          relatedPosts.length > 0 && (
            <Swiper
              modules={[Navigation, Pagination]}
              navigation
              pagination={{ clickable: true }}
              spaceBetween={24}
              breakpoints={{
                320: { slidesPerView: 1, slidesPerGroup: 1 },
                768: { slidesPerView: 2, slidesPerGroup: 2 },
                1024: { slidesPerView: 3, slidesPerGroup: 3 },
              }}
              className={styles.swiperContainer}
            >
              {relatedPosts.map((related) => (
                <SwiperSlide key={related._id}>
                  <RelatedPostCard post={related} />
                </SwiperSlide>
              ))}
            </Swiper>
          )
        )}
      </section>
    </div>
  );
};

export default ChiTietBV;
