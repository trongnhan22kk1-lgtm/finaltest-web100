import React, { useEffect, useState, useCallback } from 'react';
import { Card, Table, Button, message } from 'antd';
import { PlusOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { teacherPositionApi } from '../api/teacherPositionApi';
import StatusTag from '../components/common/StatusTag';
import PositionDrawer from '../components/positions/PositionDrawer';

export default function PositionListPage() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teacherPositionApi.getAll();
      setPositions(res.data || []);
    } catch (err) {
      message.error(err?.message || 'Không thể tải danh sách vị trí');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

  const handleSave = async (values) => {
    setSubmitting(true);
    try {
      if (selectedPosition) {
        await teacherPositionApi.update(selectedPosition._id, values);
        message.success('Cập nhật vị trí công tác thành công');
      } else {
        await teacherPositionApi.create(values);
        message.success('Tạo vị trí công tác thành công');
      }
      setDrawerOpen(false);
      setSelectedPosition(null);
      fetchPositions();
    } catch (err) {
      message.error(err?.message || 'Lưu vị trí thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: 'STT', width: 72, render: (_, __, index) => index + 1 },
    { title: 'Mã', dataIndex: 'code', width: 120 },
    { title: 'Tên', dataIndex: 'name', width: 220 },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 140,
      render: (active) => <StatusTag active={active} activeText="Hoạt động" inactiveText="Ngừng" />,
    },
    { title: 'Mô tả', dataIndex: 'des' },
    {
      title: '',
      width: 68,
      align: 'right',
      render: (_, record) => (
        <Button
          icon={<SettingOutlined />}
          onClick={() => {
            setSelectedPosition(record);
            setDrawerOpen(true);
          }}
        />
      ),
    },
  ];

  return (
    <Card bordered={false}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 14 }}>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            setSelectedPosition(null);
            setDrawerOpen(true);
          }}
        >
          Tạo
        </Button>
        <Button icon={<ReloadOutlined />} onClick={fetchPositions}>
          Làm mới
        </Button>
      </div>

      <Table rowKey="_id" loading={loading} columns={columns} dataSource={positions} pagination={false} />

      <PositionDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedPosition(null);
        }}
        initialPosition={selectedPosition}
        onSubmit={handleSave}
        submitting={submitting}
      />
    </Card>
  );
}