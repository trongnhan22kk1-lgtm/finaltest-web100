import React from 'react';
import { Table, Button, Select, Input, InputNumber, Empty } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const DEGREE_OPTIONS = [
  { value: 'Cử nhân', label: 'Cử nhân' },
  { value: 'Thạc sĩ', label: 'Thạc sĩ' },
  { value: 'Tiến sĩ', label: 'Tiến sĩ' },
  { value: 'Kỹ sư', label: 'Kỹ sư' },
];

export default function DegreeTable({ degrees, onChange }) {
  const handleAdd = () => {
    onChange([
      ...degrees,
      { key: `deg-${Date.now()}`, type: 'Cử nhân', school: '', major: '', isGraduated: true, year: '' },
    ]);
  };

  const handleFieldChange = (key, field, value) => {
    onChange(degrees.map((item) => (item.key === key ? { ...item, [field]: value } : item)));
  };

  const handleRemove = (key) => {
    onChange(degrees.filter((item) => item.key !== key));
  };

  const columns = [
    {
      title: 'Bậc',
      dataIndex: 'type',
      width: 130,
      render: (val, record) => (
        <Select
          value={val}
          options={DEGREE_OPTIONS}
          style={{ width: '100%' }}
          onChange={(v) => handleFieldChange(record.key, 'type', v)}
        />
      ),
    },
    {
      title: 'Trường',
      dataIndex: 'school',
      render: (val, record) => (
        <Input
          value={val}
          placeholder="Tên trường"
          onChange={(e) => handleFieldChange(record.key, 'school', e.target.value)}
        />
      ),
    },
    {
      title: 'Chuyên ngành',
      dataIndex: 'major',
      render: (val, record) => (
        <Input
          value={val}
          placeholder="Chuyên ngành"
          onChange={(e) => handleFieldChange(record.key, 'major', e.target.value)}
        />
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isGraduated',
      width: 140,
      render: (val, record) => (
        <Select
          value={val}
          style={{ width: '100%' }}
          options={[
            { value: true, label: 'Hoàn thành' },
            { value: false, label: 'Đang học' },
          ]}
          onChange={(v) => handleFieldChange(record.key, 'isGraduated', v)}
        />
      ),
    },
    {
      title: 'Tốt nghiệp',
      dataIndex: 'year',
      width: 110,
      render: (val, record) => (
        <InputNumber
          value={val}
          min={1950}
          max={2100}
          precision={0}
          style={{ width: '100%' }}
          placeholder="VD: 2020"
          onChange={(v) => handleFieldChange(record.key, 'year', v)}
        />
      ),
    },
    {
      title: '',
      width: 48,
      render: (_, record) => (
        <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleRemove(record.key)} />
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <Button onClick={handleAdd}>Thêm</Button>
      </div>
      <Table
        columns={columns}
        dataSource={degrees}
        pagination={false}
        size="middle"
        locale={{ emptyText: <Empty description="Trống" /> }}
      />
    </div>
  );
}