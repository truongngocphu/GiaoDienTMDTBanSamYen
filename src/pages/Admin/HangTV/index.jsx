import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  Input,
  Space,
  Button,
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  InputNumber, // 👈 Dùng InputNumber cho các trường số
  Tag,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CrownOutlined, // 👈 Icon cho Hạng
  PercentageOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import styles from "./HangTV.module.css";
import {
  getAllHangTV,
  createHangTV,
  updateHangTVById,
  deleteHangTVById,
} from "../../../services/apiHangTV"; // <-- Chỉnh lại đường dẫn nếu cần

const { TextArea } = Input;

// Hàm helper format tiền tệ
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

const HangTV = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({ search: "" });
  const [sorter, setSorter] = useState({
    field: "dieuKienTieuThu", // Sắp xếp theo điều kiện
    order: "ascend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  // --- Fetch Data ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllHangTV(params);
      if (res.success) {
        setData(res.data);
        setPagination((prev) => ({
          ...prev,
          total: res.total,
          current: Number(res.currentPage),
        }));
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      search: filters.search,
      sortField: sorter.field,
      sortOrder: sorter.order,
    };
    fetchData(params);
  }, [pagination.current, pagination.pageSize, filters, sorter, fetchData]);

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
    if (sorter.field) {
      setSorter({ field: sorter.field, order: sorter.order });
    }
  };

  const handleAddNew = () => {
    setEditingRecord(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteHangTVById(id);
      message.success("Đã xóa hạng thành viên");
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Xóa thất bại!");
    }
  };

  const handleModalSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        // Cập nhật
        await updateHangTVById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createHangTV(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Thao tác thất bại!");
    }
  };

  // --- Columns Definition for Table ---
  const columns = [
    {
      title: "Tên Hạng",
      dataIndex: "tenHang",
      key: "tenHang",
      render: (text) => {
        // --- Bắt đầu cập nhật ---
        let color = "default";
        switch (text?.toLowerCase()) {
          case "đồng":
            color = "#cd7f32"; // Màu đồng
            break;
          case "bạc":
            color = "silver"; // Màu bạc
            break;
          case "vàng":
            color = "gold"; // Màu vàng
            break;
          case "kim cương":
            color = "blue"; // Màu xanh (kim cương)
            break;
          default:
            color = "default";
        }

        return (
          <Tag
            icon={<CrownOutlined />}
            color={color}
            className={styles.itemName}
          >
            {text}
          </Tag>
        );
      },
    },
    {
      title: "Điều kiện (Tổng mua)",
      dataIndex: "dieuKienTieuThu",
      key: "dieuKienTieuThu",
      align: "right",
      render: (amount) => formatCurrency(amount),
    },
    {
      title: "Ưu đãi",
      dataIndex: "uuDaiPhanTram",
      key: "uuDaiPhanTram",
      sorter: true,
      align: "center",
      render: (percent) => (
        <Tag color="blue" icon={<PercentageOutlined />}>
          Giảm {percent}%
        </Tag>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "moTa",
      key: "moTa",
      width: "30%",
    },
    {
      title: "Hành động",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              className={styles.actionButton}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Popconfirm
              title="Bạn chắc chắn muốn xóa hạng này?"
              onConfirm={() => handleDelete(record._id)}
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
    <div className={styles.crudPage}>
      <Card bordered={false}>
        <Row
          justify="space-between"
          align="middle"
          className={styles.pageHeader}
        >
          <Col>
            <h1 className={styles.pageTitle}>Quản lý Hạng Thành Viên</h1>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={handleAddNew}
              className={styles.addButton} // Class "rực rỡ"
            >
              Thêm mới
            </Button>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className={styles.filterControls}>
          <Col xs={24} sm={12} lg={8}>
            <Input.Search
              placeholder="Tìm theo tên hạng, mô tả..."
              allowClear
              onSearch={(value) => debouncedSearch(value)}
              onChange={(e) => debouncedSearch(e.target.value)}
              size="large"
            />
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data}
          rowKey="_id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 700 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal cho Thêm mới / Cập nhật */}
      <Modal
        title={editingRecord ? "Cập nhật Hạng TV" : "Thêm mới Hạng TV"}
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" name="hangTVForm">
          <Form.Item
            name="tenHang"
            label="Tên Hạng"
            rules={[{ required: true, message: "Vui lòng nhập tên hạng!" }]}
          >
            <Input placeholder="VD: Vàng, Bạc, Đồng..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="dieuKienTieuThu"
                label="Điều kiện (Tổng tiền đã mua tối thiểu)"
                rules={[{ required: true, message: "Vui lòng nhập số tiền!" }]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                  addonAfter="VND"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="uuDaiPhanTram"
                label="Ưu đãi (Giảm giá)"
                rules={[{ required: true, message: "Vui lòng nhập % ưu đãi!" }]}
              >
                <InputNumber
                  style={{ width: "100%" }}
                  min={0}
                  max={100}
                  addonAfter="%"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="moTa" label="Mô tả quyền lợi">
            <TextArea
              rows={3}
              placeholder="VD: Giảm 5% cho tất cả đơn hàng, quà sinh nhật..."
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HangTV;
