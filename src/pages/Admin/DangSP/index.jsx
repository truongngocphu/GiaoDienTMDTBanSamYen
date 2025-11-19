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
} from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import styles from "./DangSP.module.css";
import {
  getAllDangSanPham,
  createDangSanPham,
  updateDangSanPhamById,
  deleteDangSanPhamById,
} from "../../../services/apiDangSanPham"; // <-- Chỉnh lại đường dẫn nếu cần

const { TextArea } = Input;

const DangSP = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
  });
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  // --- Fetch Data ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllDangSanPham(params);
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
      await deleteDangSanPhamById(id);
      message.success("Đã xóa Dạng sản phẩm");
      fetchData({
        page: 1, // Reset về trang 1 sau khi xóa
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
        await updateDangSanPhamById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createDangSanPham(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      fetchData({
        page: 1, // Reset về trang 1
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
      title: "Tên Dạng Sản Phẩm",
      dataIndex: "name",
      key: "name",
      // Không cần render Avatar vì model không có ảnh
      render: (text) => <span className={styles.itemName}>{text}</span>,
    },
    {
      title: "Mô tả",
      dataIndex: "mota",
      key: "mota",
      width: "40%",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => dayjs(date).format("DD/MM/YYYY"),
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
              title="Bạn chắc chắn muốn xóa mục này?"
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
            <h1 className={styles.pageTitle}>Quản lý Dạng Sản Phẩm</h1>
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
              placeholder="Tìm theo tên, mô tả..."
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
        title={
          editingRecord ? "Cập nhật Dạng Sản Phẩm" : "Thêm mới Dạng Sản Phẩm"
        }
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" name="dangSanPhamForm">
          <Form.Item
            name="name"
            label="Tên Dạng Sản Phẩm"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input />
          </Form.Item>
          {/* Model này không có 'image' */}
          <Form.Item name="mota" label="Mô tả ngắn">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DangSP;
