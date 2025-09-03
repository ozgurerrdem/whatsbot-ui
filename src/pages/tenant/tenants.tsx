import { useEffect, useMemo, useState } from "react";
import { Button, Form, Input, Modal, Popconfirm, Space, Table, Typography, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined, SearchOutlined, EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { createTenant, deleteTenant, fetchTenants, updateTenant } from "../../services/tenant";
import type { Tenant } from "../../types/tenant";

const { Title, Text } = Typography;

export default function TenantsPage() {
  const [data, setData] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Tenant | null>(null);
  const [form] = Form.useForm();
  const [q, setQ] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const rows = await fetchTenants();
      setData(rows);
    } catch (e: any) {
      message.error(e?.response?.data?.message ?? "Tenantlar yüklenemedi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const onEdit = (row: Tenant) => {
    setEditing(row);
    form.setFieldsValue({
      tenantCode: row.tenantCode,
      name: row.name,
      whatsappBusinessApiPhoneId: row.whatsappBusinessApiPhoneId,
      metaAppId: row.metaAppId,
      metaToken: row.metaToken,
    });
    setModalOpen(true);
  };

  const onDelete = async (row: Tenant) => {
    try {
      await deleteTenant(row.id);
      message.success("Silindi");
      setData((prev) => prev.filter((x) => x.id !== row.id));
    } catch (e: any) {
      message.error(e?.response?.data?.message ?? "Silme başarısız");
    }
  };

  type FormValues = {
    tenantCode: string;
    name: string;
    whatsappBusinessApiPhoneId?: string;
    metaAppId?: string;
    metaToken?: string;
  };

  const onFinish = async (values: FormValues) => {
    try {
      if (editing) {
        const updated = await updateTenant(editing.id, values);
        message.success("Güncellendi");
        setData((prev) => prev.map((x) => (x.id === editing.id ? updated : x)));
      } else {
        const created = await createTenant(values);
        message.success("Oluşturuldu");
        setData((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (e: any) {
      message.error(e?.response?.data?.message ?? "Kaydetme başarısız");
    }
  };

  const filtered = useMemo(() => {
    if (!q) return data;
    const s = q.toLowerCase();
    return data.filter((t) =>
      (t.tenantCode?.toLowerCase()?.includes(s) ?? false) ||
      (t.name?.toLowerCase()?.includes(s) ?? false) ||
      (t.whatsappBusinessApiPhoneId?.toLowerCase()?.includes(s) ?? false) ||
      (t.metaAppId?.toLowerCase()?.includes(s) ?? false)
    );
  }, [q, data]);

  const columns: ColumnsType<Tenant> = [
    {
      title: "Tenant Code",
      dataIndex: "tenantCode",
      sorter: (a, b) => a.tenantCode.localeCompare(b.tenantCode),
    },
    {
      title: "Ad",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "WABA Phone ID",
      dataIndex: "whatsappBusinessApiPhoneId",
      ellipsis: true,
    },
    {
      title: "Meta App ID",
      dataIndex: "metaAppId",
      ellipsis: true,
    },
    {
      title: "Meta Token",
      dataIndex: "metaToken",
      render: (val: string | undefined) => (val ? "••••••••" : <Text type="secondary">—</Text>),
      width: 140,
    },
    {
      title: "İşlemler",
      key: "actions",
      render: (_, row) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => onEdit(row)}>
            Düzenle
          </Button>
          <Popconfirm
            title="Silinsin mi?"
            okText="Evet"
            cancelText="Vazgeç"
            onConfirm={() => onDelete(row)}
          >
            <Button danger icon={<DeleteOutlined />}>Sil</Button>
          </Popconfirm>
        </Space>
      ),
      width: 220,
    },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: "24px auto", padding: "0 16px" }}>
      <Space style={{ marginBottom: 16, width: "100%", justifyContent: "space-between" }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>Tenants</Title>
          <Text type="secondary">Ekle, düzenle, sil</Text>
        </div>
        <Space>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Ara (code / ad / phone id / app id)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ width: 320 }}
          />
          <Button icon={<ReloadOutlined />} onClick={load} />
          <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
            Yeni Tenant
          </Button>
        </Space>
      </Space>

      <Table<Tenant>
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={filtered}
        pagination={{ pageSize: 10, showSizeChanger: false }}
      />

      <Modal
        title={editing ? "Tenant Düzenle" : "Yeni Tenant"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText={editing ? "Güncelle" : "Oluştur"}
        destroyOnClose
      >
        <Form<FormValues>
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            tenantCode: "",
            name: "",
            whatsappBusinessApiPhoneId: "",
            metaAppId: "",
            metaToken: ""
          }}
        >
          <Form.Item
            label="Tenant Code"
            name="tenantCode"
            rules={[
              { required: true, message: "Tenant code zorunlu" },
              { pattern: /^[a-z0-9-_.]+$/, message: "Küçük harf, sayı, - _ . kullanılabilir" }
            ]}
          >
            <Input placeholder="örn: acme" disabled={!!editing} />
          </Form.Item>

          <Form.Item
            label="Ad"
            name="name"
            rules={[{ required: true, message: "Ad zorunlu" }]}
          >
            <Input placeholder="örn: Acme A.Ş." />
          </Form.Item>

          <Form.Item
            label="WABA Phone ID"
            name="whatsappBusinessApiPhoneId"
            tooltip="Meta WhatsApp Business API phone id"
          >
            <Input placeholder="örn: 123456789012345" />
          </Form.Item>

          <Form.Item
            label="Meta App ID"
            name="metaAppId"
          >
            <Input placeholder="örn: 9876543210" />
          </Form.Item>

          <Form.Item
            label="Meta Token"
            name="metaToken"
            tooltip="Uzun süreli erişim token"
          >
            <Input.Password
              placeholder="token"
              iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
