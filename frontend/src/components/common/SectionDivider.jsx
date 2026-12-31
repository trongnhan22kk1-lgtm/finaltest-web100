import React from 'react';

export default function SectionDivider({ title }) {
  return (
    <div className="section-divider-text">
      <span style={{ fontWeight: 600, fontSize: 14, color: '#1f2937' }}>{title}</span>
    </div>
  );
}