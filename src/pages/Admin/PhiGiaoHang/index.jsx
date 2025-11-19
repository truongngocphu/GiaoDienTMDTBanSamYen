import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  message,
  Space,
  Tag,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CarOutlined,
} from "@ant-design/icons";
import {
  createPhiGiaoHang,
  getAllPhiGiaoHang,
  updatePhiGiaoHangById,
  deletePhiGiaoHangById,
} from "../../../services/apiPhiGiaoHang";
import styles from "./PhiGiaoHang.module.css";

const PhiGiaoHang = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  // 🟢 Load dữ liệu
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await getAllPhiGiaoHang();
      if (res.success) {
        setList(res.data || []);
      } else {
        message.error(res.message || "Không thể tải dữ liệu!");
      }
    } catch (err) {
      message.error(err.response?.data?.message || "Lỗi khi tải dữ liệu!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🟢 Lưu dữ liệu (Thêm/Sửa)
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      let res;
      if (editing) {
        res = await updatePhiGiaoHangById(editing._id, values);
      } else {
        res = await createPhiGiaoHang(values);
      }

      if (res.success) {
        message.success(
          editing ? "Cập nhật thành công!" : "Thêm mới thành công!"
        );
        fetchData();
        setModalVisible(false);
        setEditing(null);
        form.resetFields();
      } else {
        message.error(res.message || "Lưu thất bại!");
      }
    } catch (err) {
      if (!err.errorFields) {
        message.error(err.response?.data?.message || "Lỗi khi lưu dữ liệu!");
      }
    }
  };

  // 🔴 Xóa
  const handleDelete = (record) => {
    Modal.confirm({
      title: "Xác nhận xóa?",
      content: `Bạn có chắc muốn xóa phí "${record.name}"?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      async onOk() {
        try {
          const res = await deletePhiGiaoHangById(record._id);
          if (res.success) {
            message.success("Đã xóa thành công!");
            fetchData();
          } else {
            message.error(res.message || "Không thể xóa!");
          }
        } catch (err) {
          message.error(err.response?.data?.message || "Lỗi khi xóa!");
        }
      },
    });
  };

  // 🟡 Sửa
  const handleEdit = (record) => {
    setEditing(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  // 🧱 Cột bảng
  const columns = [
    {
      title: "Tên phí",
      dataIndex: "name",
      render: (text) => (
        <Tooltip title={text}>
          <b>{text}</b>
        </Tooltip>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "mota",
      ellipsis: true,
    },
    {
      title: "Giá trị",
      dataIndex: "giaTri",
      render: (v) => <Tag color="blue">{v.toLocaleString("vi-VN")} ₫</Tag>,
    },
    {
      title: "Điều kiện áp dụng (>)",
      dataIndex: "dieuKienApDung",
      render: (v) =>
        v > 0 ? (
          <span>
            Tổng đơn hàng trên <br /> {v.toLocaleString("vi-VN")} VNĐ
          </span>
        ) : (
          <i>Không có</i>
        ),
    },
    {
      title: "Kích hoạt",
      dataIndex: "kichHoat",
      render: (v) =>
        v ? <Tag color="green">Đang dùng</Tag> : <Tag color="red">Tạm tắt</Tag>,
    },
    {
      title: "Hành động",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Chỉnh sửa">
            <Button
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <h2>
          <CarOutlined /> Quản lý phí giao hàng
        </h2>
        <div className={styles.actions}>
          <Button size="large" icon={<ReloadOutlined />} onClick={fetchData}>
            Tải lại
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              setEditing(null);
              setModalVisible(true);
            }}
            className={styles.addButton}
            size="large"
          >
            Thêm mới
          </Button>
        </div>
      </div>

      <Table
        bordered
        columns={columns}
        dataSource={list}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 6 }}
        className={styles.table}
      />

      {/* Modal thêm/sửa */}
      <Modal
        maskClosabl={false}
        open={modalVisible}
        title={editing ? "Cập nhật phí giao hàng" : "Thêm phí giao hàng mới"}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Tên phí"
            name="name"
            rules={[{ required: true, message: "Nhập tên phí giao hàng!" }]}
          >
            <Input placeholder="VD: Phí nội thành Hà Nội" />
          </Form.Item>

          <Form.Item label="Mô tả" name="mota">
            <Input.TextArea
              rows={2}
              placeholder="VD: Áp dụng cho khu vực Hà Nội"
            />
          </Form.Item>

          <Form.Item
            label="Giá trị (VNĐ)"
            name="giaTri"
            rules={[{ required: true, message: "Nhập giá trị phí!" }]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              step={1000}
              placeholder="VD: 30.000 ₫"
              formatter={(value) =>
                `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
              }
              parser={(value) => value.replace(/\s?₫|(\.)/g, "")}
            />
          </Form.Item>

          <Form.Item label="Điều kiện áp dụng ( > VNĐ)" name="dieuKienApDung">
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              step={10000}
              placeholder="VD: 500.000 ₫ để được miễn phí"
              formatter={(value) =>
                `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
              }
              parser={(value) => value.replace(/\s?₫|(\.)/g, "")}
            />
          </Form.Item>

          <Form.Item
            label="Kích hoạt"
            name="kichHoat"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PhiGiaoHang;
