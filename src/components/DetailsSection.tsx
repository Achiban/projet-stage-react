import React from 'react';
import '../styles/pages.css';

interface DetailsItem {
  label: string;
  value?: React.ReactNode;
}

interface DetailsSectionProps {
  title: string;
  items: DetailsItem[];
}

export const DetailsSection: React.FC<DetailsSectionProps> = ({ title, items }) => {
  return (
    <section className="details-section">
      <h4>{title}</h4>
      {items.map((item) => (
        <p key={item.label}>
          <strong>{item.label} :</strong> {item.value || '-'}
        </p>
      ))}
    </section>
  );
};
