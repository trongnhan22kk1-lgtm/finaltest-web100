import React from 'react';
import { Layout, Menu } from 'antd';
import { TeamOutlined, ApartmentOutlined } from '@ant-design/icons';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import TeacherListPage from './pages/TeacherListPage';
import PositionListPage from './pages/PositionListPage';

const { Header, Content } = Layout;

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = location.pathname.includes('teacher-positions')
    ? 'positions'
    : 'teachers';

  return (
    <Layout style={{ minHeight: '100vh', background: '#fafafa' }}>
      <Header
        style={{
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          paddingInline: 24,
        }}
      >
        <div style={{ fontWeight: 700, color: '#4338ca', fontSize: 16 }}>
          Quản lý Giáo viên
        </div>
        <Menu
          mode="horizontal"
          selectedKeys={[selectedKey]}
          onClick={({ key }) =>
            navigate(key === 'positions' ? '/teacher-positions' : '/teachers')
          }
          style={{ borderBottom: 'none', flex: 1 }}
          items={[
            { key: 'teachers', icon: <TeamOutlined />, label: 'Giáo viên' },
            { key: 'positions', icon: <ApartmentOutlined />, label: 'Vị trí công tác' },
          ]}
        />
      </Header>

      <Content style={{ padding: 20 }}>
        <Routes>
          <Route path="/teachers" element={<TeacherListPage />} />
          <Route path="/teacher-positions" element={<PositionListPage />} />
          <Route path="*" element={<Navigate to="/teachers" replace />} />
        </Routes>
      </Content>
    </Layout>
  );
}