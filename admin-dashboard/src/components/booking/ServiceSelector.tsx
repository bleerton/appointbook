import type { Service } from '@/types';
import { Clock } from 'lucide-react';

interface ServiceSelectorProps {
  services: Service[];
  selectedService?: Service | null;
  onSelect: (service: Service) => void;
}

export function ServiceSelector({
  services,
  selectedService,
  onSelect,
}: ServiceSelectorProps) {
  if (services.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0', marginBottom: '24px' }} className="booking-animate">
        <div style={{
          width: '80px',
          height: '80px',
          margin: '0 auto 24px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, var(--booking-primary)/10 0%, var(--booking-primary-light)/10 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--booking-text-secondary)',
          fontSize: '32px'
        }}>
          ✓
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--booking-text-primary)', marginBottom: '8px' }}>
          No services available
        </h3>
        <p style={{ fontSize: '14px', color: 'var(--booking-text-tertiary)' }}>
          Please check back later
        </p>
      </div>
    );
  }

  return (
    <div className="booking-service-grid booking-animate booking-animate-delay-1" style={{ marginBottom: '24px' }}>
      {services.map((service) => {
        const isSelected = selectedService?.id === service.id;

        return (
          <div
            key={service.id}
            onClick={() => onSelect(service)}
            className={`booking-service-item ${isSelected ? 'active' : ''}`}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '12px'
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: service.color,
                opacity: 0.2
              }} />
              <Clock size={16} style={{ color: 'var(--booking-text-tertiary)' }} />
              <span style={{ fontSize: '12px', color: 'var(--booking-text-tertiary)' }}>
                {service.duration} min
              </span>
            </div>
            <h3 className="booking-service-name">{service.name}</h3>
            {service.description && (
              <p style={{
                fontSize: '13px',
                color: 'var(--booking-text-tertiary)',
                marginBottom: '12px',
                lineHeight: '1.4'
              }}>
                {service.description}
              </p>
            )}
            <div className="booking-service-price">${service.price.toFixed(0)}</div>
          </div>
        );
      })}
    </div>
  );
}
