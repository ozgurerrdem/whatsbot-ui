import React, { useEffect, useState } from "react";
import { Table, message } from "antd";
import api from "../services/api"; // senin verdiğin api.ts dosyasının yolu

interface Tenant {
  id: number;
  name: string;
  domain: string;
}

const TenantList: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    api
      .get<Tenant[]>("/api/tenants")
      .then((res) => {
        console.log("Tenants fetched:", res, res.data);
        setTenants(res.data);
      })
      .catch((err) => {
        console.error(err);
        message.error("Tenant listesi alınırken hata oluştu.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Domain",
      dataIndex: "domain",
      key: "domain",
    },
  ];

  return (
    <div>
      <h2>Tenants</h2>
      <Table
        dataSource={tenants}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={false}
      />
    </div>
  );
};

export default TenantList;
