import { useEffect, useState } from "react";
import { Table, Typography, Space, Form, Input, Button, message, Card } from "antd";
import api from "../services/api";

type Contact = {
  id: string;
  tenantId: string;
  waPhone: string;
  name: string;
  createdAt?: string;
};

export default function Contacts() {
  const [data, setData] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await api.get<Contact[]>("/api/contacts");
      setData(res.data);
    } catch (err: any) {
      message.error("Kayıtlar alınamadı");
    } finally {
      setLoading(false);
    }
  };

  const onCreate = async (values: any) => {
    try {
      await api.post("/api/contacts", null, {
        params: { waPhone: values.waPhone, name: values.name },
      });
      message.success("Kayıt eklendi");
      form.resetFields();
      fetchContacts();
    } catch {
      message.error("Kayıt eklenemedi");
    }
  };

  useEffect(() => { fetchContacts(); }, []);

  return (
    <Space direction="vertical" style={{ width: "100%" }}>
      <Typography.Title level={3}>Contacts</Typography.Title>

      <Card>
        <Form form={form} layout="inline" onFinish={onCreate}>
          <Form.Item name="waPhone" rules={[{ required: true, message: "Telefon zorunlu" }]}>
            <Input placeholder="90555..." />
          </Form.Item>
          <Form.Item name="name">
            <Input placeholder="Ad Soyad" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">Ekle</Button>
          </Form.Item>
        </Form>
      </Card>

      <Table<Contact>
        loading={loading}
        dataSource={data}
        rowKey={(r) => r.id}
        columns={[
          { title: "Ad", dataIndex: "name" },
          { title: "Telefon", dataIndex: "waPhone" },
          { title: "Created At", dataIndex: "createdAt" },
          { title: "Id", dataIndex: "id" },
        ]}
      />
    </Space>
  );
}
