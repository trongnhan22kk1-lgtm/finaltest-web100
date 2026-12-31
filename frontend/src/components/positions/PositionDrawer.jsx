import React, { useEffect } from 'react';
import { Drawer, Form, Input, Radio, Button } from 'antd';
import { SaveOutlined } from '@ant-design/icons';

export default function PositionDrawer({ open, onClose, initialPosition, onSubmit, submitting }) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (initialPosition) {
        form.setFieldsValue(initialPosition);
      } else {
        form.resetFields();
        form.setFieldsValue({ isActive: true });
      }
    }
  }, [open, initialPosition, form]);

  return (
    <Drawer title="Vị trí công tác" open={open} onClose={onClose} width={420}>
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item label="Mã" name="code" rules={[{ required: true, message: 'Vui lòng nhập mã vị trí' }]}>
          <Input placeholder="VD: GVBM" />
        </Form.Item>

        <Form.Item label="Tên" name="name" rules={[{ required: true, message: 'Vui lòng nhập tên vị trí' }]}>
          <Input placeholder="VD: Giáo viên bộ môn" />
        </Form.Item>

        <Form.Item label="Mô tả" name="des" rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}>
          <Input.TextArea rows={3} placeholder="Mô tả ngắn về vị trí" />
        </Form.Item>

        <Form.Item label="Trạng thái" name="isActive" rules={[{ required: true, message: 'Chọn trạng thái' }]}>
          <Radio.Group buttonStyle="solid">
            <Radio.Button value={true}>Hoạt động</Radio.Button>
            <Radio.Button value={false}>Ngừng</Radio.Button>
          </Radio.Group>
        </Form.Item>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
          <Button icon={<SaveOutlined />} loading={submitting} onClick={() => form.submit()}>
            Lưu
          </Button>
        </div>
      </Form>
    </Drawer>
  );
}