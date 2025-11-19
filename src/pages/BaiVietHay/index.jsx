import React, { useState, useEffect, useCallback } from "react";
import { Avatar, Pagination, Skeleton, message } from "antd";
import { Link, useNavigate, useSearchParams } from "react-router-dom"; // Giả định bạn dùng React Router
import styles from "./BaiVietHay.module.css";

// Giả định API services của bạn
// Bạn cần đảm bảo đường dẫn import này là chính xác
import { getAllBaiViet } from "../../services/apiBaiViet";
import { getAllTheLoaiBaiViet } from "../../services/apiTheLoaiBaiViet";
import PageTitle from "../../components/PageTitle/PageTitle";
import { convertToSlug } from "../../utils/scrollUtils";

// ===================================
// COMPONENT CARD BÀI VIẾT
// ===================================
const PostCard = ({ post }) => (
  <Link
    to={`/bai-viet-hay/${convertToSlug(post.title)}-${post.maBV}`}
    className={styles.card}
  >
    <div className={styles.cardImageWrapper}>
      <img
        src={post.anhBia || "https://placehold.co/600x400?text=No+Image"}
        alt={post.title}
      />
    </div>

    <div className={styles.cardContent}>
      <h3 className={styles.cardTitle}>{post.title}</h3>
      <p className={styles.cardExcerpt}>{post.moTaNgan}</p>

      <div className={styles.authorBox}>
        <Avatar src={post?.nguoiTao?.avatar} size={36} />
        <span className={styles.authorName}>{post?.nguoiTao?.hoTen}</span>
        <span className={styles.cardDate}>
          {new Date(post.ngayDang).toLocaleDateString("vi-VN")}
        </span>
      </div>
    </div>
  </Link>
);

// ===================================
// COMPONENT CHÍNH: BAI VIET HAY
// ===================================
const BaiVietHay = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 18, // Lưới 3x3
    total: 0,
  });

  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Lấy query params từ URL (ví dụ: /bai-viet-hay?theLoai=...)
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Lấy ID thể loại từ URL, nếu không có thì là null (Tất cả)
  const selectedCategory = searchParams.get("theLoai");

  // === FETCH DANH MỤC ===
  useEffect(() => {
    const fetchCategories = async () => {
      setLoadingCategories(true);
      try {
        const res = await getAllTheLoaiBaiViet({ page: 1, limit: 100 });
        if (res.success) {
          setCategories(res.data);
        } else {
          message.error("Không thể tải danh mục.");
        }
      } catch (error) {
        message.error("Lỗi tải danh mục.");
      } finally {
        setLoadingCategories(false);
      }
    };
    fetchCategories();
  }, []);

  // === FETCH BÀI VIẾT (khi trang hoặc thể loại thay đổi) ===
  const fetchPosts = useCallback(
    async (page, categoryId) => {
      setLoadingPosts(true);
      try {
        const params = {
          page: page,
          limit: pagination.pageSize,
          status: true, // Chỉ lấy bài đã duyệt
        };

        if (categoryId) {
          params.theLoai = categoryId;
        }

        // Giả định API không cần token cho việc xem public
        const res = await getAllBaiViet(params, null);

        if (res.success) {
          setPosts(res.data);
          setPagination((prev) => ({
            ...prev,
            current: page,
            total: res.total,
          }));
        } else {
          message.error("Không thể tải danh sách bài viết.");
        }
      } catch (error) {
        message.error("Lỗi tải bài viết.");
      } finally {
        setLoadingPosts(false);
      }
    },
    [pagination.pageSize]
  ); // Chỉ phụ thuộc vào pageSize

  // Tự động fetch khi trang hoặc selectedCategory thay đổi
  useEffect(() => {
    fetchPosts(pagination.current, selectedCategory);
  }, [pagination.current, selectedCategory, fetchPosts]);

  // === HANDLERS ===
  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, current: page }));
    // Cuộn lên đầu trang
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCategoryClick = (categoryId) => {
    // Cập nhật URL
    if (categoryId) {
      navigate(`/bai-viet-hay?theLoai=${categoryId}`);
    } else {
      navigate(`/bai-viet-hay`);
    }
    // Reset về trang 1
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // === RENDER CHÍNH ===
  return (
    <div className={styles.container}>
      <div className={styles.breadcrumb}>
        <Link to="/">Trang chủ</Link>
        <span> / </span>
        <span>Tin tức & Sự kiện</span>
      </div>
      <PageTitle title={"Tin tức & Sự kiện hay nhất"} />

      <div className={styles.mainLayout}>
        {/* === CỘT LỌC (SIDEBAR) === */}

        <aside className={styles.sidebar}>
          <h2 className={styles.filterTitle}>Danh mục</h2>
          <ul className={styles.categoryList}>
            {/* Nút "Tất cả" */}
            <li
              className={`${styles.categoryItem} ${
                !selectedCategory ? styles.activeCategory : ""
              }`}
              onClick={() => handleCategoryClick(null)}
            >
              Tất cả
            </li>

            {/* Render danh mục */}
            {categories.map((cat) => (
              <li
                key={cat._id}
                className={`${styles.categoryItem} ${
                  selectedCategory === cat._id ? styles.activeCategory : ""
                }`}
                onClick={() => handleCategoryClick(cat._id)}
              >
                {cat.ten}
              </li>
            ))}
          </ul>
        </aside>

        {/* === CỘT NỘI DUNG CHÍNH === */}
        <main className={styles.content}>
          {posts.length === 0 ? (
            // Báo rỗng
            <div className={styles.emptyState}>
              <p>Không tìm thấy bài viết nào trong danh mục này.</p>
            </div>
          ) : (
            // Hiển thị Card
            <div className={styles.cardGrid}>
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}

          {/* Phân trang */}
          {!loadingPosts && pagination.total > pagination.pageSize && (
            <div className={styles.paginationWrapper}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={handlePageChange}
                showSizeChanger={false} // Ẩn "show size changer" cho gọn
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default BaiVietHay;
