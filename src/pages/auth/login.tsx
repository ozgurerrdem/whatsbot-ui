import React, { useState } from "react";
import {
  Button,
  Card,
  Checkbox,
  Divider,
  Flex,
  Form,
  Input,
  Typography,
  Alert,
  theme,
} from "antd";
import { LockOutlined, UserOutlined, LoginOutlined } from "@ant-design/icons";
import { useAuth } from "../../auth/auth-context";

const { Title, Text } = Typography;

export default function Login() {
  const { login } = useAuth();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    token: { colorBgContainer, colorBorderSecondary, colorTextSecondary },
  } = theme.useToken();

  const onFinish = async (values: { username: string; password: string; remember?: boolean }) => {
    setError(null);
    setSubmitting(true);
    try {
      // remember check'i istersen username’i localStorage’a yazmak için kullanabilirsin
      await login(values.username.trim(), values.password);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? "Giriş başarısız. Bilgilerinizi kontrol edin.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex
      vertical
      align="center"
      justify="center"
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(1200px 600px at 10% -10%, rgba(45, 120, 255, 0.12), transparent), radial-gradient(1200px 600px at 110% 110%, rgba(45, 120, 255, 0.12), transparent)",
        padding: 24,
      }}
    >
      <Card
        bordered
        style={{
          width: 380,
          maxWidth: "92vw",
          boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
          borderColor: colorBorderSecondary,
          background: colorBgContainer,
        }}
      >
        <Flex vertical gap={8} align="center">
          <img
            src="/vite.svg"
            alt="logo"
            style={{ width: 48, height: 48, opacity: 0.9 }}
          />
          <Title level={3} style={{ margin: 0 }}>
            Whatsbot Admin
          </Title>
          <Text type="secondary" style={{ marginBottom: 8 }}>
            Lütfen hesabınıza giriş yapın
          </Text>
        </Flex>

        {error && (
          <Alert
            type="error"
            message={error}
            showIcon
            style={{ marginTop: 12, marginBottom: 12 }}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          autoComplete="on"
          style={{ marginTop: 8 }}
          initialValues={{
            username: "",
            password: "",
            remember: true,
          }}
        >
          <Form.Item
            name="username"
            label="Kullanıcı Adı"
            rules={[{ required: true, message: "Kullanıcı adını giriniz" }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="admin"
              size="large"
              autoFocus
              allowClear
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Şifre"
            rules={[{ required: true, message: "Şifrenizi giriniz" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="••••••••"
              size="large"
            />
          </Form.Item>

          <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox> Beni hatırla </Checkbox>
            </Form.Item>
            <a href="#" style={{ color: colorTextSecondary }}>Şifremi unuttum</a>
          </Flex>

          <Button
            type="primary"
            htmlType="submit"
            icon={<LoginOutlined />}
            size="large"
            block
            loading={submitting}
          >
            Giriş Yap
          </Button>

          <Divider plain style={{ margin: "16px 0" }} />

          <Flex justify="center">
            <Text type="secondary">
              Yardım için <a href="#">destek</a> ile iletişime geçin.
            </Text>
          </Flex>
        </Form>
      </Card>
    </Flex>
  );
}
