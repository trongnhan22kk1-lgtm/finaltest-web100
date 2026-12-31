import React, { useEffect, useState } from 'react';
import { Drawer, Form, Input, DatePicker, Select, Upload, Button, Row, Col, Avatar } from 'antd';
import { CloudUploadOutlined, SaveOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import SectionDivider from '../common/SectionDivider';
import DegreeTable from './DegreeTable';

export default function TeacherDrawer({ open, onClose, positions, initialTeacher, onSubmit, submitting }) {
  const [form] = Form.useForm();
  const [degrees, setDegrees] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    if (open) {
      if (initialTeacher) {
        form.setFieldsValue({
          name: initialTeacher.name,
          dob: initialTeacher.dob ? dayjs(initialTeacher.dob) : null,
          phoneNumber: initialTeacher.phoneNumber,
          email: initialTeacher.email,
          identity: initialTeacher.identity,
          address: initialTeacher.address,
          teacherPositions: (initialTeacher.teacherPositions || []).map((p) => p._id || p),
        });
        setDegrees((initialTeacher.degrees || []).map((d, i) => ({ ...d, key: d._id || `deg-${i}` })));
        setAvatarUrl(initialTeacher.userId?.avatar || '');
      } else {
        form.resetFields();
        setDegrees([]);
        setAvatarUrl('');
      }
    }
  }, [open, initialTeacher, form]);

  const handleFinish = (values) => {
    onSubmit({
      name: values.name,
      email: values.email,
      phoneNumber: values.phoneNumber,
      address: values.address,
      identity: values.identity,
      dob: values.dob ? values.dob.format('YYYY-MM-DD') : null,
      teacherPositions: values.teacherPositions,
      degrees: degrees.map(({ key, year, ...rest }) => ({
        ...rest,
        year: year !== '' && year !== null && year !== undefined ? Number(year) : undefined,
      })),
    });
  };

  return (
    <Drawer
      title={initialTeacher ? 'Chi tiết thông tin giáo viên' : 'Tạo thông tin giáo viên'}
      open={open}
      onClose={onClose}
      width={900}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button icon={<SaveOutlined />} loading={submitting} onClick={() => form.submit()}>
            Lưu
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Row gutter={24} align="top">
          <Col xs={24} md={7} style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 18 }}>
            <Avatar
              size={104}
              shape="square"
              src={avatarUrl || undefined}
              icon={<UserOutlined />}
              style={{ backgroundColor: '#f3f1ff', color: '#4338ca' }}
            />
            <Upload
              showUploadList={false}
              beforeUpload={(file) => {
                const reader = new FileReader();
                reader.onload = () => setAvatarUrl(reader.result);
                reader.readAsDataURL(file);
                return false;
              }}
            >
              <div
                style={{
                  width: 108,
                  height: 104,
                  border: '1px dashed #d9d9d9',
                  borderRadius: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                  padding: 8,
                  textAlign: 'center',
                }}
              >
                <CloudUploadOutlined style={{ fontSize: 18, color: '#6b7280' }} />
                <span style={{ fontSize: 11, color: '#6b7280' }}>Upload file</span>
                <strong style={{ fontSize: 12, color: '#4b5563' }}>Chọn ảnh</strong>
              </div>
            </Upload>
          </Col>

          <Col xs={24} md={17}>
            <SectionDivider title="Thông tin cá nhân" />
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="Họ và tên" name="name" rules={[{ required: true, message: 'Vui lòng nhập họ và tên' }]}>
                  <Input placeholder="VD: Nguyễn Văn A" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Ngày sinh" name="dob" rules={[{ required: true, message: 'Vui lòng chọn ngày sinh' }]}>
                  <DatePicker style={{ width: '100%' }} placeholder="Chọn ngày sinh" format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Số điện thoại" name="phoneNumber" rules={[{ required: true, message: 'Vui lòng nhập số điện thoại' }]}>
                  <Input placeholder="Nhập số điện thoại" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[{ required: true, message: 'Vui lòng nhập email' }, { type: 'email', message: 'Email không hợp lệ' }]}
                >
                  <Input placeholder="example@school.edu.vn" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Số CCCD" name="identity" rules={[{ required: true, message: 'Vui lòng nhập số CCCD' }]}>
                  <Input placeholder="Nhập số CCCD" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="Địa chỉ" name="address" rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}>
                  <Input placeholder="Địa chỉ thường trú" />
                </Form.Item>
              </Col>
            </Row>
          </Col>
        </Row>

        <SectionDivider title="Thông tin công tác" />
        <Form.Item
          label="Vị trí công tác"
          name="teacherPositions"
          rules={[{ required: true, message: 'Chọn ít nhất một vị trí công tác' }]}
        >
          <Select
            mode="multiple"
            placeholder="Chọn các vị trí công tác"
            options={positions.map((p) => ({ value: p._id, label: `${p.code} - ${p.name}` }))}
          />
        </Form.Item>

        <SectionDivider title="Học vị" />
        <DegreeTable degrees={degrees} onChange={setDegrees} />
      </Form>
    </Drawer>
  );
}