import React, { useState } from "react";
import { Modal, Tabs, Form, Input, Button, message } from "antd";
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import styles from "./LoginModal.module.css";
import { registerUser } from "../../services/apiAuth";
import { useAuth } from "../../contexts/AuthContext";

const { TabPane } = Tabs;

const LoginModal = ({ open, onClose }) => {
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();
  const [loadingRegister, setLoadingRegister] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const { user, isLoggedIn, handleLogin, handleLogout } = useAuth();

  const onLogin = async (values) => {
    setLoadingLogin(true);
    try {
      const res = await handleLogin(values);
      if (res && res.token) {
        message.success(res.message);
        loginForm.resetFields(); // Reset form đăng nhập
        registerForm.resetFields(); // Reset form đăng ký
        onClose(); // Đóng modal sau khi submit
      } else {
        message.error(res.message || "Đăng nhập thất bại!");
      }
    } catch (error) {
      message.error(error.message || "Đăng nhập thất bại!");
    } finally {
      setLoadingLogin(false);
    }
  };

  const onRegister = async (values) => {
    setLoadingRegister(true);
    try {
      await registerUser(values);
      message.success("Đăng ký thành công! Vui lòng đăng nhập.");
      loginForm.resetFields(); // Reset form đăng nhập
      registerForm.resetFields(); // Reset form đăng ký
      onClose(); // Đóng modal sau khi submit
    } catch (error) {
      message.error(error.message || "Đăng ký thất bại!");
    } finally {
      setLoadingRegister(false);
    }
  };

  const handleClose = () => {
    loginForm.resetFields(); // Reset form đăng nhập
    registerForm.resetFields(); // Reset form đăng ký
    onClose(); // Gọi hàm onClose từ component cha để đóng Modal
  };

  return (
    <Modal
      maskClosable={false}
      open={open}
      onCancel={handleClose}
      footer={null} // Bỏ footer mặc định
      className={styles.modalWrapper}
      centered // Căn giữa màn hình
    >
      <Tabs defaultActiveKey="1" centered className={styles.tabs}>
        {/* --- TAB ĐĂNG NHẬP --- */}
        <TabPane tab="Đăng nhập" key="1">
          <div className={styles.formContainer}>
            <Form onFinish={onLogin} layout="vertical" form={loginForm}>
              <Form.Item
                label="Email hoặc Số điện thoại"
                name="taiKhoan"
                rules={[
                  { required: true, message: "Vui lòng nhập email hoặc SĐT" },
                ]}
              >
                <Input
                  placeholder="Nhập email hoặc số điện thoại"
                  size="large"
                />
              </Form.Item>
              <Form.Item
                label="Mật khẩu"
                name="matKhau"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
              >
                <Input.Password placeholder="Nhập mật khẩu" size="large" />
              </Form.Item>
              <Form.Item>
                <a href="#" className={styles.formForgot}>
                  Quên mật khẩu?
                </a>
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  className={styles.submitButton}
                  size="large"
                  block
                >
                  ĐĂNG NHẬP
                </Button>
              </Form.Item>
            </Form>
          </div>
        </TabPane>

        {/* --- TAB ĐĂNG KÝ --- */}
        <TabPane tab="Đăng ký" key="2">
          <div className={styles.formContainer}>
            <Form onFinish={onRegister} layout="vertical" form={registerForm}>
              <Form.Item
                label="Họ và Tên"
                name="hoTen"
                rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
              >
                <Input placeholder="Nhập họ và tên" size="large" />
              </Form.Item>
              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Vui lòng nhập email" },
                  { type: "email", message: "Email không hợp lệ" },
                ]}
              >
                <Input placeholder="Nhập email của bạn" size="large" />
              </Form.Item>
              <Form.Item
                label="Số điện thoại"
                name="soDienThoai"
                rules={[
                  { required: true, message: "Vui lòng nhập số điện thoại" },
                  {
                    pattern: /^(0[1-9][0-9]{8})$/,
                    message: "Số điện thoại không hợp lệ",
                  },
                ]}
              >
                <Input
                  placeholder="Nhập số điện thoại"
                  size="large"
                  maxLength={10}
                />
              </Form.Item>
              <Form.Item
                label="Địa chỉ"
                name="diaChi"
                rules={[{ required: true, message: "Vui lòng nhập địa chỉ" }]}
              >
                <Input placeholder="Nhập địa chỉ" size="large" />
              </Form.Item>
              <Form.Item
                label="Mật khẩu"
                name="matKhau"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
              >
                <Input.Password placeholder="Nhập mật khẩu" size="large" />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  className={styles.submitButton}
                  size="large"
                  block
                >
                  ĐĂNG KÝ
                </Button>
              </Form.Item>
            </Form>
          </div>
        </TabPane>
      </Tabs>
    </Modal>
  );
};

export default LoginModal;
