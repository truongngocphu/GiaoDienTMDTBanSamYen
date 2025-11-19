import React, { useState, useEffect, useCallback } from "react";
import {
  Button,
  Pagination,
  message,
  Spin,
  Modal as AntModal,
  Input,
  Select, // === THAY ĐỔI / THÊM MỚI ===
} from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import styles from "./BaiViet.module.css";
import {
  xoaBaiViet,
  toggleTrangThaiBaiViet,
  getAllBaiViet,
} from "../../../services/apiBaiViet";
// === THAY ĐỔI / THÊM MỚI ===
// Giả định bạn có file service riêng để gọi API người dùng
// Hãy đảm bảo đường dẫn này đúng với cấu trúc dự án của bạn
import { getDanhSachNguoiDung } from "../../../services/apiNguoiDung";
import BaiVietCard from "./BaiVietCard";
import BaiVietModal from "./BaiVietModal";
import { useAuth } from "../../../contexts/AuthContext";

// === THAY ĐỔI / THÊM MỚI ===
// Lấy Option từ Select để dùng trong Select.Option
const { Option } = Select;

const BaiViet = () => {
  const [baiVietList, setBaiVietList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12,
    total: 0,
  });

  // === THAY ĐỔI / THÊM MỚI ===
  // Mở rộng state filters
  const [filters, setFilters] = useState({
    title: "",
    status: "", // ('' = all, 'true' = đã duyệt, 'false' = chưa duyệt)
    nguoiTao: "", // ('' = all, 'user_id' = lọc theo người tạo)
  });

  // State mới để chứa danh sách người dùng cho bộ lọc
  const [nguoiDungList, setNguoiDungList] = useState([]);
  // === HẾT THAY ĐỔI ===

  const [modalOpen, setModalOpen] = useState(false);
  const [currentPost, setCurrentPost] = useState(null); // Dùng để sửa

  const { user, token } = useAuth(); // Lấy user và token

  //   console.log("user: ", user);

  // === THAY ĐỔI / THÊM MỚI ===
  // Lấy danh sách người dùng (admin, cuahang...) để làm bộ lọc
  useEffect(() => {
    const fetchNguoiDung = async () => {
      try {
        // Bạn có thể thêm params nếu chỉ muốn lấy "admin" hoặc "cuahang"
        const res = await getDanhSachNguoiDung();
        if (res.success) {
          setNguoiDungList(res.data);
        } else {
          message.error("Không thể tải danh sách người dùng để lọc");
        }
      } catch (error) {
        message.error("Lỗi tải danh sách người dùng");
      }
    };

    fetchNguoiDung();
  }, []); // Chỉ chạy 1 lần khi component mount
  // === HẾT THAY ĐỔI ===

  // Hàm fetch data
  const fetchData = useCallback(
    async (page, pageSize) => {
      setLoading(true);
      try {
        // === THAY ĐỔI / THÊM MỚI ===
        // Thêm các filter mới vào params
        const params = {
          page: page,
          limit: pageSize,
          title: filters.title,
          status: filters.status,
          nguoiTao: filters.nguoiTao,
        };
        // === HẾT THAY ĐỔI ===

        // Lọc bỏ các param rỗng
        Object.keys(params).forEach(
          (key) =>
            (params[key] === "" || params[key] === null) && delete params[key]
        );

        const res = await getAllBaiViet(params, token);
        if (res.success) {
          setBaiVietList(res.data);
          setPagination((prev) => ({
            ...prev,
            total: res.total,
            current: page,
            pageSize: pageSize,
          }));
        } else {
          message.error(res.message || "Không thể tải danh sách bài viết");
        }
      } catch (error) {
        message.error("Lỗi kết nối máy chủ");
      } finally {
        setLoading(false);
      }
    },
    // === THAY ĐỔI / THÊM MỚI ===
    [token, filters] // Thay vì chỉ phụ thuộc `filters.title`, ta phụ thuộc cả object `filters`
    // === HẾT THAY ĐỔI ===
  );

  // Effect đầu tiên để tải data
  useEffect(() => {
    fetchData(pagination.current, pagination.pageSize);
  }, [fetchData, pagination.current, pagination.pageSize, filters]);

  // Xử lý thay đổi trang
  const handlePageChange = (page, pageSize) => {
    fetchData(page, pageSize);
  };

  // Xử lý tìm kiếm
  const handleSearch = (value) => {
    setFilters((prev) => ({ ...prev, title: value }));

    // === THAY ĐỔI ===
    // Reset về trang 1. useEffect sẽ tự động gọi fetchData
    setPagination((prev) => ({ ...prev, current: 1 }));
    // KHÔNG gọi fetchData(1, pagination.pageSize); ở đây
  };

  // Xử lý chung cho các bộ lọc (Select)
  const handleFilterChange = (key, value) => {
    // === THAY ĐỔI ===
    setFilters((prev) => ({ ...prev, [key]: value || "" }));

    // Reset về trang 1. useEffect sẽ tự động gọi fetchData
    setPagination((prev) => ({ ...prev, current: 1 }));
    // KHÔNG gọi fetchData(1, pagination.pageSize); ở đây
  };

  // Mở modal (thêm mới)
  const handleAdd = () => {
    setCurrentPost(null);
    setModalOpen(true);
  };

  // Mở modal (cập nhật)
  const handleEdit = (post) => {
    setCurrentPost(post);
    setModalOpen(true);
  };

  // Đóng modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setCurrentPost(null);
  };

  // Khi Thêm/Sửa thành công
  const handleModalSuccess = () => {
    handleCloseModal();
    // Tải lại data ở trang hiện tại
    fetchData(pagination.current, pagination.pageSize);
  };

  // Xử lý Xóa
  const handleDelete = (id) => {
    AntModal.confirm({
      title: "Bạn chắc chắn muốn xóa?",
      content: "Bài viết sẽ bị xóa vĩnh viễn và không thể khôi phục.",
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setLoading(true);
          await xoaBaiViet(id, token);
          message.success("Xóa bài viết thành công!");
          // Tải lại trang đầu tiên sau khi xóa
          fetchData(1, pagination.pageSize);
        } catch (error) {
          message.error("Không thể xóa bài viết");
          setLoading(false);
        }
      },
    });
  };

  // Xử lý Bật/Tắt trạng thái
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      // Cập nhật UI ngay lập tức để tạo cảm giác mượt
      setBaiVietList((prevList) =>
        prevList.map((post) =>
          post._id === id ? { ...post, status: !currentStatus } : post
        )
      );
      // Gọi API
      const res = await toggleTrangThaiBaiViet(id, token);
      if (res.success) {
        message.success(res.message);
      } else {
        // Rollback nếu API lỗi
        setBaiVietList((prevList) =>
          prevList.map((post) =>
            post._id === id ? { ...post, status: currentStatus } : post
          )
        );
        message.error(res.message || "Không thể cập nhật trạng thái");
      }
    } catch (error) {
      // Rollback nếu API lỗi
      setBaiVietList((prevList) =>
        prevList.map((post) =>
          post._id === id ? { ...post, status: currentStatus } : post
        )
      );
      message.error("Lỗi: Không thể cập nhật trạng thái");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Quản lý Bài Viết</h1>
        <div className={styles.actions}>
          <Input.Search
            placeholder="Tìm kiếm theo tiêu đề..."
            onSearch={handleSearch}
            enterButton={<SearchOutlined />}
            className={styles.searchBar}
            size="large"
            allowClear
          />

          {/* === THAY ĐỔI / THÊM MỚI === */}
          <Select
            placeholder="Lọc theo trạng thái"
            className={styles.filterSelect} // Thêm class để custom style
            style={{ width: 180 }} // Thêm style
            allowClear
            size="large"
            onChange={(value) => handleFilterChange("status", value)}
            value={filters.status || undefined} // Dùng undefined để placeholder hiển thị
          >
            <Option value="">Tất cả trạng thái</Option>
            <Option value="true">Đã duyệt</Option>
            <Option value="false">Chưa duyệt</Option>
          </Select>

          <Select
            placeholder="Lọc theo người đăng"
            className={styles.filterSelect} // Thêm class để custom style
            style={{ width: 220 }} // Thêm style
            onChange={(value) => handleFilterChange("nguoiTao", value)}
            showSearch
            allowClear
            size="large"
            value={filters.nguoiTao || undefined}
            loading={nguoiDungList.length === 0}
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.children ?? "")
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            <Option value="">Tất cả người đăng</Option>
            {nguoiDungList.map((u) => (
              <Option key={u._id} value={u._id}>
                {u.hoTen}
              </Option>
            ))}
          </Select>
          {/* === HẾT THAY ĐỔI === */}

          <Button
            size="large"
            type="primary"
            className={styles.addButton}
            icon={<PlusOutlined />}
            onClick={handleAdd}
          >
            Thêm bài viết
          </Button>
        </div>
      </div>

      <Spin spinning={loading}>
        <div className={styles.cardGrid}>
          {baiVietList.map((post) => (
            <BaiVietCard
              key={post._id}
              post={post}
              user={user} // Truyền user xuống Card
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>

        {baiVietList.length === 0 && !loading && (
          <div className={styles.emptyState}>Không tìm thấy bài viết nào.</div>
        )}

        <div className={styles.pagination}>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={handlePageChange}
            showSizeChanger
            disabled={loading}
          />
        </div>
      </Spin>

      {/* Modal Thêm/Sửa */}
      <BaiVietModal
        open={modalOpen}
        post={currentPost}
        onClose={handleCloseModal}
        onSuccess={handleModalSuccess}
        token={token} // Token để modal tự gọi API
      />
    </div>
  );
};

export default BaiViet;
