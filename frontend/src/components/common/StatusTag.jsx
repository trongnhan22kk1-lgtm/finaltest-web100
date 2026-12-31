import React from 'react';
import { Tag } from 'antd';

export default function StatusTag({ active, activeText, inactiveText }) {
  return (
    <Tag
      color={active ? '#52c41a' : 'default'}
      style={{ borderRadius: 4, paddingInline: 10, fontWeight: 500, marginInlineEnd: 0 }}
    >
      {active ? activeText : inactiveText}
    </Tag>
  );
}