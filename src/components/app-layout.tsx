import React, { useMemo, useState } from "react";
import {
    Layout,
    Menu,
    Dropdown,
    Typography,
    Avatar,
    Tag,
    Breadcrumb,
    theme,
} from "antd";
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    HomeOutlined,
    ApartmentOutlined,
    UserOutlined,
    LogoutOutlined,
} from "@ant-design/icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/auth-context";

const { Header, Sider, Content, Footer } = Layout;
const { Title } = Typography;
const { useToken } = theme;

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { token: antdToken } = useToken();
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    // Sider tamamen kontrollü (otomatik collapse yok)
    const [collapsed, setCollapsed] = useState(false);

    const isAdmin = (user?.roles ?? []).some((r) => r.includes("ADMIN"));
    const initials = useMemo(() => {
        const text = (user?.firstName || user?.username || "?").trim();
        return text.slice(0, 1).toUpperCase();
    }, [user]);

    const menuItems = useMemo(
        () =>
            [
                { key: "/", icon: <HomeOutlined />, label: <Link to="/">Home</Link> },
                ...(isAdmin
                    ? [
                        {
                            key: "/tenants",
                            icon: <ApartmentOutlined />,
                            label: <Link to="/tenants">Tenants</Link>,
                        },
                    ]
                    : []),
            ] as any[],
        [isAdmin]
    );

    const userMenu = {
        items: [
            {
                key: "profile",
                label: (
                    <div style={{ pointerEvents: "none", opacity: 0.7 }}>
                        <UserOutlined /> &nbsp; {user?.username}
                    </div>
                ),
            },
            { type: "divider" as const },
            {
                key: "logout",
                icon: <LogoutOutlined />,
                label: "Çıkış yap",
                onClick: logout,
            },
        ],
    };

    const selectedKeys = useMemo(() => {
        if (location.pathname.startsWith("/tenants")) return ["/tenants"];
        return ["/"];
    }, [location.pathname]);

    return (
        <Layout style={{ minHeight: "100vh", minWidth: 1024 }}>
            {/* SIDER */}
            <Sider
                collapsed={collapsed}
                collapsible
                onCollapse={(v) => setCollapsed(v)}
                width={240}
                collapsedWidth={64}
                style={{
                    background: "#fff",
                    borderRight: `1px solid ${antdToken.colorBorderSecondary}`,
                    position: "sticky",
                    top: 0,
                    height: "100vh",
                }}
                trigger={null}
            >
                {/* Logo / Title */}
                <div
                    style={{
                        height: 64,
                        display: "flex",
                        alignItems: "center",
                        padding: collapsed ? "0 16px" : "0 20px",
                        borderBottom: `1px solid ${antdToken.colorBorderSecondary}`,
                        gap: 12,
                    }}
                >
                    <div
                        style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: antdToken.colorPrimary,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            fontWeight: 700,
                        }}
                    >
                        W
                    </div>
                    {!collapsed && (
                        <Title level={5} style={{ margin: 0 }}>
                            Whatsbot
                        </Title>
                    )}
                </div>

                <Menu
                    mode="inline"
                    selectedKeys={selectedKeys}
                    items={menuItems}
                    onClick={({ key }) => navigate(String(key))}
                    style={{
                        borderRight: 0,
                        height: `calc(100vh - 64px)`,
                        overflow: "auto",
                    }}
                />
            </Sider>

            {/* MAIN */}
            <Layout>
                {/* HEADER — üç bölmeli, sağ kısım sabit */}
                <Header
                    style={{
                        height: 64,
                        background: "#fff",
                        borderBottom: `1px solid ${antdToken.colorBorderSecondary}`,
                        display: "flex",
                        alignItems: "center",
                        paddingInline: 16,
                        columnGap: 12,
                        position: "sticky",
                        top: 0,
                        zIndex: 10,
                    }}
                >
                    {/* SOL: toggle */}
                    <div
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            flex: "none",
                            cursor: "pointer",
                            fontSize: 18,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 36,
                            height: 36,
                            borderRadius: 8,
                            color: antdToken.colorTextSecondary,
                            border: `1px solid ${antdToken.colorBorderSecondary}`,
                        }}
                    >
                        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    </div>

                    {/* ORTA: breadcrumb — nowrap + ellipsis */}
                    <div style={{ flex: 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap" }}>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/">Home</Link> },
                                ...(location.pathname.startsWith("/tenants") ? [{ title: "Tenants" }] : []),
                            ]}
                        />
                    </div>

                    {/* SAĞ: rozet + kullanıcı — nowrap */}
                    <div
                        style={{
                            flex: "none",
                            display: "flex",
                            alignItems: "center",
                            columnGap: 8,
                            whiteSpace: "nowrap",
                            flexWrap: "nowrap",
                        }}
                    >
                        {isAdmin && <Tag color="blue">ADMIN</Tag>}
                        {(user as any)?.tenantCode && <Tag>{(user as any).tenantCode}</Tag>}

                        <Dropdown menu={userMenu} trigger={["click"]}>
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                    cursor: "pointer",
                                    paddingInline: 8,
                                    paddingBlock: 6,
                                    borderRadius: 8,
                                    border: `1px solid ${antdToken.colorBorderSecondary}`,
                                }}
                            >
                                <Avatar size="small">{initials}</Avatar>
                                <span style={{ fontWeight: 500 }}>
                                    {user?.firstName || user?.username}
                                </span>
                            </div>
                        </Dropdown>
                    </div>
                </Header>


                {/* CONTENT */}
                <Content
                    style={{
                        padding: 24,
                        background: antdToken.colorBgLayout,
                        minHeight: "calc(100vh - 64px)",
                    }}
                >
                    <div
                        style={{
                            background: "#fff",
                            border: `1px solid ${antdToken.colorBorderSecondary}`,
                            borderRadius: 12,
                            padding: 24,
                            minHeight: "calc(100vh - 64px - 64px - 48px)",
                        }}
                    >
                        {children}
                    </div>
                </Content>

                <Footer style={{ textAlign: "center", color: antdToken.colorTextTertiary }}>
                    © {new Date().getFullYear()} Whatsbot
                </Footer>
            </Layout>
        </Layout>
    );
};

export default AppLayout;
