import { formatDate, formatTime } from '@/lib/utils';
import type { Service, PublicBusiness } from '@/types';
import { Calendar, Clock, User, Phone, Mail, FileText } from 'lucide-react';

interface BookingSummaryProps {
  service: Service;
  date: string;
  time: string;
  clientDetails: {
    phone: string;
    name: string;
    email?: string;
    notes?: string;
  };
  business: PublicBusiness;
}

export function BookingSummary({
  service,
  date,
  time,
  clientDetails,
  business,
}: BookingSummaryProps) {
  const SummaryRow = ({ icon: Icon, label, value }: any) => (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 0',
      borderBottom: '1px solid var(--booking-primary)/10'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--booking-text-secondary)', fontSize: '14px' }}>
        <Icon size={16} style={{ color: 'var(--booking-primary)' }} />
        {label}
      </div>
      <div style={{ color: 'var(--booking-text-primary)', fontWeight: '600', fontSize: '15px' }}>
        {value}
      </div>
    </div>
  );

  return (
    <div className="booking-animate booking-animate-delay-2" style={{ marginBottom: '24px' }}>
      {/* Service Card */}
      <div className="booking-summary-card">
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: service.color,
            opacity: 0.15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: service.color
            }} />
          </div>
          <div>
            <h3 className="booking-service-name">{service.name}</h3>
            <p style={{ fontSize: '14px', color: 'var(--booking-text-secondary)' }}>
              {service.description}
            </p>
          </div>
        </div>

        {/* Appointment Details */}
        <div style={{ marginBottom: '20px' }}>
          <SummaryRow
            icon={Calendar}
            label="Date"
            value={formatDate(date)}
          />
          <SummaryRow
            icon={Clock}
            label="Time"
            value={formatTime(time)}
          />
          <SummaryRow
            icon={Clock}
            label="Duration"
            value={`${service.duration} minutes`}
          />
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 0'
          }}>
            <span style={{ color: 'var(--booking-text-secondary)', fontSize: '14px' }}>Price</span>
            <span style={{ color: 'var(--booking-primary)', fontWeight: '700', fontSize: '18px' }}>
              ${service.price.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Client Information */}
      <div style={{
        background: 'var(--booking-bg-secondary)',
        borderRadius: '14px',
        padding: '20px',
        marginBottom: '24px'
      }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--booking-text-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Your Information
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={16} style={{ color: 'var(--booking-text-secondary)' }} />
            <span style={{ color: 'var(--booking-text-primary)', fontWeight: '500' }}>{clientDetails.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Phone size={16} style={{ color: 'var(--booking-text-secondary)' }} />
            <span style={{ color: 'var(--booking-text-primary)', fontWeight: '500' }}>{clientDetails.phone}</span>
          </div>
          {clientDetails.email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} style={{ color: 'var(--booking-text-secondary)' }} />
              <span style={{ color: 'var(--booking-text-primary)', fontWeight: '500' }}>{clientDetails.email}</span>
            </div>
          )}
          {clientDetails.notes && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <FileText size={16} style={{ color: 'var(--booking-text-secondary)', flexShrink: 0 }} />
              <span style={{ color: 'var(--booking-text-primary)', fontWeight: '500' }}>{clientDetails.notes}</span>
            </div>
          )}
        </div>
      </div>

      {/* Business Info */}
      <div style={{
        background: 'var(--booking-bg-secondary)',
        borderRadius: '14px',
        padding: '16px',
        fontSize: '13px',
        color: 'var(--booking-text-secondary)'
      }}>
        <p style={{ marginBottom: '8px' }}>
          📍 <strong>{business.name}</strong>
        </p>
        {business.address && (
          <p style={{ color: 'var(--booking-text-tertiary)' }}>
            {business.address}
          </p>
        )}
        {business.phone && (
          <p style={{ color: 'var(--booking-text-tertiary)' }}>
            {business.phone}
          </p>
        )}
      </div>
    </div>
  );
}
