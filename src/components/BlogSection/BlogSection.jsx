import React, { useState, useEffect } from "react";
import { Row, Col } from "antd";
import styles from "./BlogSection.module.css";

// Import API (Đảm bảo đường dẫn đúng)
import { getAllTheLoaiBaiViet } from "../../services/apiTheLoaiBaiViet";
import { getAllBaiViet } from "../../services/apiBaiViet";
import { convertToSlug } from "../../utils/scrollUtils";

// --- Component Card Bài Viết Nhỏ (Giữ nguyên) ---
const SmallPostCard = ({ post }) => (
  <a
    href={`/bai-viet-hay/${convertToSlug(post.title)}-${post.maBV}`}
    className={styles.smallPostCard}
  >
    <img src={post.anhBia} alt={post.title} className={styles.smallImage} />
    <div className={styles.smallContent}>
      <h5>{post.title}</h5>
    </div>
  </a>
);

// --- Component Card Bài Viết Nổi Bật (Giữ nguyên) ---
const FeaturedPostCard = ({ post }) => (
  <a
    href={`/bai-viet-hay/${convertToSlug(post.title)}-${post.maBV}`}
    className={styles.featuredPostCard}
  >
    <div className={styles.featuredImageWrapper}>
      <img src={post.anhBia} alt={post.title} />
    </div>
    <div className={styles.featuredContent}>
      <h4>{post.title}</h4>
      <p>{post.moTaNgan}</p>
    </div>
  </a>
);

const BlogSection = () => {
  // === THAY ĐỔI: State lưu thêm 'total' ===
  const [category1, setCategory1] = useState({
    ten: "Đang tải...",
    posts: [],
    total: 0,
  });
  const [category2, setCategory2] = useState({
    ten: "Đang tải...",
    posts: [],
    total: 0,
  });
  // const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // setLoading(true);

        // 1. Lấy TẤT CẢ thể loại
        const categoryRes = await getAllTheLoaiBaiViet({ page: 1, limit: 2 });
        if (
          !categoryRes.success ||
          !categoryRes.data ||
          categoryRes.data.length === 0
        ) {
          throw new Error("Không thể tải thể loại.");
        }

        const firstCat = categoryRes.data[0];
        const secondCat =
          categoryRes.data.length > 1 ? categoryRes.data[1] : null;

        // 3. Gọi API cho Thể loại 1
        if (firstCat) {
          const params = {
            page: 1,
            limit: 4, // Vẫn chỉ lấy 4 bài để hiển thị
            theLoai: firstCat._id,
            status: true,
          };
          const postRes = await getAllBaiViet(params, null);
          if (postRes.success) {
            // === THAY ĐỔI: Lưu cả 'total' ===
            setCategory1({
              ten: firstCat.ten,
              posts: postRes.data,
              total: postRes.total, // Lấy tổng số bài
            });
          } else {
            setCategory1({ ten: firstCat.ten, posts: [], total: 0 });
          }
        }

        // 4. Gọi API cho Thể loại 2
        if (secondCat) {
          const params = {
            page: 1,
            limit: 4,
            theLoai: secondCat._id,
            status: true,
          };
          const postRes = await getAllBaiViet(params, null);
          if (postRes.success) {
            // === THAY ĐỔI: Lưu cả 'total' ===
            setCategory2({
              ten: secondCat.ten,
              posts: postRes.data,
              total: postRes.total, // Lấy tổng số bài
            });
          } else {
            setCategory2({ ten: secondCat.ten, posts: [], total: 0 });
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu BlogSection:", error);
      } finally {
        // setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <Row gutter={[48, 48]}>
          {/* ====== 1. CỘT THỂ LOẠI 1 (ĐỘNG) ====== */}
          <Col xs={24} lg={12}>
            <h2 className={styles.sectionTitle}>{category1.ten}</h2>

            {/* Bài viết nổi bật */}
            {category1.posts.length > 0 && (
              <FeaturedPostCard post={category1.posts[0]} />
            )}

            {/* Danh sách 3 bài nhỏ */}
            <div className={styles.postList}>
              {category1.posts.slice(1, 4).map((post) => (
                <SmallPostCard key={post._id} post={post} />
              ))}
            </div>

            {/* === THAY ĐỔI: Chỉ hiển thị nút khi total > 4 === */}
            {category1.total > 4 && (
              <a href="/bai-viet-hay" className={styles.seeMoreButton}>
                Xem tất cả ({category1.total} bài)
              </a>
            )}
          </Col>

          {/* ====== 2. CỘT THỂ LOẠI 2 (ĐỘNG) ====== */}
          <Col xs={24} lg={12}>
            <h2 className={styles.sectionTitle}>{category2.ten}</h2>

            {/* Bài viết nổi bật */}
            {category2.posts.length > 0 && (
              <FeaturedPostCard post={category2.posts[0]} />
            )}

            {/* Danh sách 3 bài nhỏ */}
            <div className={styles.postList}>
              {category2.posts.slice(1, 4).map((post) => (
                <SmallPostCard key={post._id} post={post} />
              ))}
            </div>

            {/* === THAY ĐỔI: Chỉ hiển thị nút khi total > 4 === */}
            {category2.total > 4 && (
              <a href="/bai-viet-hay" className={styles.seeMoreButton}>
                Xem tất cả ({category2.total} bài)
              </a>
            )}
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default BlogSection;
