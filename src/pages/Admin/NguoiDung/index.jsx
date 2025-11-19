import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Select,
  Space,
  Button,
  Avatar,
  Tag,
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  Checkbox,
} from "antd";
import {
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
  UnlockOutlined,
  CrownOutlined,
  RiseOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash"; // Thư viện hữu ích để tối ưu tìm kiếm
import styles from "./NguoiDung.module.css";
import {
  getDanhSachNguoiDung,
  toggleStatus,
  phanQuyen,
  xoaNguoiDung,
  updatePermissions,
} from "../../../services/apiNguoiDung"; // <-- Chỉnh lại đường dẫn nếu cần

// Import các hàm API bạn đã tạo

const { Option } = Select;

const NguoiDung = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    vaiTro: "",
  });
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();

  const [permissionModal, setPermissionModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  const PAGE_PERMISSIONS = [
    // ADMIN + NHÂN VIÊN
    { value: "/admin/dashboard", label: "Trang thống kê doanh thu hệ thống" },
    { value: "/admin/donhang-admin", label: "Quản lý đơn hàng" },
    { value: "/admin/dangsp-admin", label: "Dạng sản phẩm" },
    { value: "/admin/thuong-hieu-admin", label: "Thương hiệu" },
    { value: "/admin/loaispcon-admin", label: "Loại sản phẩm con" },
    { value: "/admin/the-loai-admin", label: "Thể loại" },
    { value: "/admin/san-pham-admin", label: "Sản phẩm" },
    { value: "/admin/cong-dung-admin", label: "Công dụng" },
    { value: "/admin/baiviet-admin", label: "Bài viết" },

    // ADMIN ONLY
    { value: "/admin/nguoi-dung-qladmin", label: "Quản lý người dùng" },
    { value: "/admin/makm-admin", label: "Mã khuyến mãi" },
    { value: "/admin/iconfavicon-admin", label: "Logo & Favicon" },
    { value: "/admin/banner-admin", label: "Banner" },
    { value: "/admin/hangtv-admin", label: "Hạng thành viên" },
    { value: "/admin/loai-noibat-admin", label: "Loại nổi bật" },
    { value: "/admin/theloaibv-admin", label: "Thể loại bài viết" },
    { value: "/admin/phi-giao-hang-admin", label: "Phí giao hàng" },
  ];

  const openPermissionModal = (user) => {
    setSelectedUser(user);
    setSelectedPermissions(user.permissions || []);
    setPermissionModal(true);
  };

  const savePermissions = async () => {
    try {
      await updatePermissions(selectedUser._id, selectedPermissions);
      message.success("Đã cập nhật quyền truy cập!");
      setPermissionModal(false);
      fetchUsers({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (err) {
      message.error("Cập nhật thất bại!");
    }
  };

  // --- Fetch Data ---
  const fetchUsers = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getDanhSachNguoiDung(params);
      if (res.success) {
        setUsers(res.data);
        setPagination((prev) => ({
          ...prev,
          total: res.total,
          current: Number(res.currentPage),
        }));
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách người dùng!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      search: filters.search,
      vaiTro: filters.vaiTro,
      sortField: sorter.field,
      sortOrder: sorter.order,
    };
    fetchUsers(params);
  }, [pagination.current, pagination.pageSize, filters, sorter, fetchUsers]);

  // Debounce search input to avoid excessive API calls
  const debouncedSearch = useCallback(
    debounce((value) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 500),
    []
  );

  // --- Handlers ---
  const handleTableChange = (pagination, filters, sorter) => {
    setPagination({
      current: pagination.current,
      pageSize: pagination.pageSize,
      total: pagination.total,
    });
    // API backend của bạn chưa hỗ trợ sort từ table, ta sẽ tự làm
    if (sorter.field) {
      setSorter({ field: sorter.field, order: sorter.order });
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    form.setFieldsValue({ vaiTro: user.vaiTro });
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      await phanQuyen(editingUser._id, values.vaiTro);
      message.success(`Đã cập nhật vai trò cho ${editingUser.hoTen}`);
      setIsModalOpen(false);
      fetchUsers({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Cập nhật thất bại!");
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await toggleStatus(user._id);
      message.success(
        `Đã ${user.isActive ? "khóa" : "mở khóa"} tài khoản ${user.hoTen}`
      );
      fetchUsers({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Thao tác thất bại!");
    }
  };

  const handleDelete = async (user) => {
    try {
      await xoaNguoiDung(user._id);
      message.success(`Đã xóa người dùng ${user.hoTen}`);
      fetchUsers({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Xóa thất bại!");
    }
  };

  // --- Columns Definition for Table ---
  const columns = [
    {
      title: "Thông Tin Người Dùng",
      dataIndex: "hoTen",
      key: "hoTen",
      render: (text, record) => (
        <div className={styles.userInfo}>
          <Avatar src={record?.avatar} icon={<UserOutlined />} size={40} />
          <div className={styles.userInfoText}>
            <span className={styles.userName}>
              {record?.hoTen || "Chưa cập nhật"}
            </span>
            <span className={styles.userEmail}>{record?.email}</span>
            <span className={styles.userEmail}>{record?.soDienThoai}</span>
            <span className={styles.userEmail}>{record?.diaChi}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Vai trò",
      dataIndex: "vaiTro",
      key: "vaiTro",
      render: (role) => {
        let color = "default";
        if (role === "admin") color = "blue";
        if (role === "cuahang") color = "purple";
        return (
          <Tag color={color}>
            {role === "admin"
              ? "Chủ website"
              : role === "cuahang"
              ? "Nhân viên"
              : "Khách hàng"}
          </Tag>
        );
      },
    },
    {
      title: "RANK",
      dataIndex: ["hangThanhVien", "tenHang"], // Truy cập nested data
      key: "rank",
      render: (tenHang, record) =>
        tenHang ? (
          <Tag icon={<CrownOutlined />} color="gold">
            {tenHang}
          </Tag>
        ) : (
          <Tag>Chưa có</Tag>
        ),
    },
    {
      title: "Tổng Đơn",
      dataIndex: ["thongKe", "tongSoDonHang"],
      key: "tongSoDonHang",
      align: "center",
    },
    {
      title: "Tổng Mua",
      dataIndex: ["thongKe", "tongTienDaMua"],
      key: "tongTienDaMua",
      align: "right",
      render: (amount) =>
        new Intl.NumberFormat("vi-VN", {
          style: "currency",
          currency: "VND",
        }).format(amount),
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive) => (
        <Tag color={isActive ? "success" : "default"}>
          {isActive ? "Hoạt động" : "Bị khóa"}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Phân quyền trang">
            <Button
              type="text"
              size="large"
              icon={<CrownOutlined />}
              onClick={() => openPermissionModal(record)}
            />
          </Tooltip>

          <Tooltip title="Chỉnh sửa vai trò">
            <Button
              type="text"
              size="large"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              className={styles.actionButton}
            />
          </Tooltip>
          <Tooltip title={record.isActive ? "Khóa tài khoản" : "Mở khóa"}>
            <Popconfirm
              title={`Bạn chắc chắn muốn ${
                record.isActive ? "khóa" : "mở khóa"
              } tài khoản này?`}
              onConfirm={() => handleToggleStatus(record)}
              okText="Đồng ý"
              cancelText="Hủy"
            >
              <Button
                type="text"
                icon={record.isActive ? <LockOutlined /> : <UnlockOutlined />}
                className={`${styles.actionButton} ${styles.lockButton}`}
              />
            </Popconfirm>
          </Tooltip>
          <Tooltip title="Xóa người dùng">
            <Popconfirm
              title="Hành động này không thể hoàn tác. Bạn chắc chắn muốn xóa?"
              onConfirm={() => handleDelete(record)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                danger
                className={styles.actionButton}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.userManagementPage}>
      <Card bordered={false}>
        <Row
          justify="space-between"
          align="middle"
          className={styles.pageHeader}
        >
          <Col>
            <h1 className={styles.pageTitle}>Quản lý Người Dùng</h1>
          </Col>
          <Col>{/* Nút thêm mới - Tạm ẩn */}</Col>
        </Row>

        <Row gutter={[16, 16]} className={styles.filterControls}>
          <Col xs={24} sm={12} lg={8}>
            <Input.Search
              placeholder="Tìm theo tên, email, SĐT..."
              allowClear
              onSearch={(value) => debouncedSearch(value)}
              onChange={(e) => debouncedSearch(e.target.value)}
              size="large"
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Select
              placeholder="Lọc theo vai trò"
              allowClear
              onChange={(value) => {
                setFilters((prev) => ({ ...prev, vaiTro: value || "" }));
                setPagination((prev) => ({ ...prev, current: 1 }));
              }}
              style={{ width: "100%" }}
              size="large"
            >
              <Option value="admin">Admin</Option>
              <Option value="cuahang">Nhân viên</Option>
              <Option value="user">Khách hàng</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} lg={10}>
            {/* Sắp xếp thủ công vì backend chưa hỗ trợ */}
            <Space>
              <span>Sắp xếp theo:</span>
              <Button
                icon={
                  sorter.order === "ascend" ? (
                    <SortAscendingOutlined />
                  ) : (
                    <SortDescendingOutlined />
                  )
                }
                onClick={() =>
                  setSorter({
                    field: "thongKe.tongTienDaMua",
                    order: sorter.order === "ascend" ? "descend" : "ascend",
                  })
                }
                size="large"
              >
                Tổng Mua
              </Button>
              <Button
                icon={
                  sorter.order === "ascend" ? (
                    <SortAscendingOutlined />
                  ) : (
                    <SortDescendingOutlined />
                  )
                }
                onClick={() =>
                  setSorter({
                    field: "thongKe.tongSoDonHang",
                    order: sorter.order === "ascend" ? "descend" : "ascend",
                  })
                }
                size="large"
              >
                Tổng Đơn
              </Button>
            </Space>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="_id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 1200 }}
          className={styles.userTable}
        />
      </Card>

      {editingUser && (
        <Modal
          title={`Cập nhật vai trò cho: ${editingUser.hoTen}`}
          open={isModalOpen}
          onOk={handleModalOk}
          onCancel={() => setIsModalOpen(false)}
          okText="Lưu thay đổi"
          cancelText="Hủy"
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="vaiTro"
              label="Vai trò mới"
              rules={[{ required: true, message: "Vui lòng chọn vai trò!" }]}
            >
              <Select placeholder="Chọn vai trò">
                <Option value="admin">Admin</Option>
                <Option value="cuahang">Nhân viên</Option>
                <Option value="user">Khách hàng</Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      )}

      <Modal
        title={`Phân quyền cho: ${selectedUser?.hoTen}`}
        open={permissionModal}
        onOk={savePermissions}
        onCancel={() => setPermissionModal(false)}
        okText="Lưu"
        cancelText="Hủy"
        maskClosable={false}
      >
        <Checkbox.Group
          value={selectedPermissions}
          onChange={(list) => setSelectedPermissions(list)}
        >
          <Row>
            {PAGE_PERMISSIONS.map((p) => (
              <Col span={24} key={p.value} style={{ margin: "6px 0" }}>
                <Checkbox value={p.value}>{p.label}</Checkbox>
              </Col>
            ))}
          </Row>
        </Checkbox.Group>
      </Modal>
    </div>
  );
};

export default NguoiDung;
