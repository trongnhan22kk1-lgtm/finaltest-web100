import React, { useEffect, useState, useCallback } from 'react';
import { Card, Table, Input, Button, Space, Avatar, message, Tooltip } from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  UserAddOutlined,
  EyeOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { teacherApi } from '../api/teacherApi';
import { teacherPositionApi } from '../api/teacherPositionApi';
import StatusTag from '../components/common/StatusTag';
import TeacherDrawer from '../components/teachers/TeacherDrawer';

export default function TeacherListPage() {
  const [teachers, setTeachers] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const fetchTeachers = useCallback(async (page = 1, limit = 10, keyword = '') => {
    setLoading(true);
    try {
      const res = await teacherApi.getAll({ page, limit, search: keyword });
      setTeachers(res.data || []);
      setPagination({
        current: res.pagination?.page || page,
        pageSize: res.pagination?.limit || limit,
        total: res.pagination?.total || 0,
      });
    } catch (err) {
      message.error(err?.message || 'Không thể tải danh sách giáo viên');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPositions = useCallback(async () => {
    try {
      const res = await teacherPositionApi.getAll();
      setPositions(res.data || []);
    } catch {
      // xử lý khi chưa bật backend
    }
  }, []);

  useEffect(() => {
    fetchTeachers(1, 10, '');
    fetchPositions();
  }, [fetchTeachers, fetchPositions]);

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (selectedTeacher) {
        await teacherApi.update(selectedTeacher._id, payload);
        message.success('Cập nhật giáo viên thành công');
      } else {
        await teacherApi.create(payload);
        message.success('Tạo giáo viên mới thành công');
      }
      setDrawerOpen(false);
      setSelectedTeacher(null);
      fetchTeachers(pagination.current, pagination.pageSize, search);
    } catch (err) {
      message.error(err?.message || 'Lưu thông tin thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: 'Mã', dataIndex: 'code', width: 130 },
    {
      title: 'Giáo viên',
      key: 'info',
      render: (_, record) => (
        <Space align="center" size={12}>
          <Avatar shape="square" size={42}>
            {record.name?.slice(0, 2).toUpperCase()}
          </Avatar>
          <div style={{ lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600 }}>{record.name}</div>
            <div style={{ fontSize: 12, color: '#6b7280', fontStyle: 'italic' }}>
              {record.email}
            </div>
            <div style={{ fontSize: 12, color: '#4b5563' }}>
              {record.phoneNumber}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Trình độ (cao nhất)',
      key: 'degree',
      render: (_, record) => {
        const top = record.degrees?.[0];
        if (!top) return <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>N/A</span>;
        return (
          <div style={{ lineHeight: 1.4 }}>
            <div>Bậc: {top.type}</div>
            <div>Chuyên ngành: {top.major}</div>
          </div>
        );
      },
    },
    {
      title: 'Bộ môn',
      dataIndex: 'department',
      width: 100,
      render: (val) => (
        <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>{val || 'N/A'}</span>
      ),
    },
    {
      title: (
        <Space size={4}>
          <span>TT Công tác</span>
          <Tooltip title="Vị trí công tác hiện tại của giáo viên">
            <InfoCircleOutlined style={{ color: '#6b7280' }} />
          </Tooltip>
        </Space>
      ),
      key: 'positions',
      render: (_, record) =>
        (record.teacherPositions || []).map((p) => p.name).join(', ') || 'N/A',
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 130,
      render: (active) => (
        <StatusTag active={active} activeText="Đang công tác" inactiveText="Ngừng công tác" />
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedTeacher(record);
            setDrawerOpen(true);
          }}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <Card bordered={false}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 14 }}>
        <Input
          allowClear
          prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
          placeholder="Tìm kiếm thông tin"
          style={{ width: 240 }}
          value={search}
          onChange={(e) => {
            const val = e.target.value;
            setSearch(val);
            fetchTeachers(1, pagination.pageSize, val);
          }}
        />
        <Button
          icon={<ReloadOutlined />}
          onClick={() => fetchTeachers(pagination.current, pagination.pageSize, search)}
        >
          Tải lại
        </Button>
        <Button
          icon={<UserAddOutlined />}
          onClick={() => {
            setSelectedTeacher(null);
            setDrawerOpen(true);
          }}
        >
          Tạo mới
        </Button>
      </div>

      <Table
        rowKey="_id"
        loading={loading}
        columns={columns}
        dataSource={teachers}
        scroll={{ x: 980 }}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showTotal: (total) => <span style={{ color: '#4338ca' }}>Tổng: {total}</span>,
          onChange: (page, pageSize) => fetchTeachers(page, pageSize, search),
        }}
      />

      <TeacherDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedTeacher(null);
        }}
        positions={positions}
        initialTeacher={selectedTeacher}
        onSubmit={handleSave}
        submitting={submitting}
      />
    </Card>
  );
}