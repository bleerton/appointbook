import { User, Phone, Mail, FileText } from 'lucide-react';

interface ClientDetailsFormProps {
  clientDetails: {
    phone: string;
    name: string;
    email: string;
    notes: string;
  };
  onChange: (field: string, value: string) => void;
}

export function ClientDetailsForm({
  clientDetails,
  onChange,
}: ClientDetailsFormProps) {
  const errors: Record<string, string> = {};

  if (!clientDetails.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!/^[+]?[\d\s()-]{7,}$/.test(clientDetails.phone.trim())) {
    errors.phone = 'Please enter a valid phone number';
  }

  if (!clientDetails.name.trim()) {
    errors.name = 'Name is required';
  }

  if (clientDetails.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientDetails.email.trim())) {
    errors.email = 'Please enter a valid email';
  }

  const FormField = ({
    id,
    label,
    icon: Icon,
    type = 'text',
    value,
    placeholder,
    isTextarea = false,
    isOptional = false,
    error,
  }: any) => (
    <div style={{ marginBottom: '24px' }}>
      <label className="booking-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{
          width: '24px',
          height: '24px',
          borderRadius: '6px',
          background: 'var(--booking-primary)/10',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Icon size={14} style={{ color: 'var(--booking-primary)' }} />
        </div>
        {label}
        {isOptional && <span style={{ fontSize: '12px', color: 'var(--booking-text-tertiary)', fontWeight: '400' }}>(optional)</span>}
        {!isOptional && <span style={{ color: 'var(--booking-error)' }}>*</span>}
      </label>
      {isTextarea ? (
        <textarea
          id={id}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(id, e.target.value)}
          className="booking-textarea booking-input"
          style={{
            borderColor: error ? 'var(--booking-error)' : 'var(--booking-border)',
            marginTop: '8px'
          }}
        />
      ) : (
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(id, e.target.value)}
          className="booking-input"
          style={{
            borderColor: error ? 'var(--booking-error)' : 'var(--booking-border)',
            marginTop: '8px'
          }}
        />
      )}
      {error && (
        <p style={{ fontSize: '12px', color: 'var(--booking-error)', marginTop: '6px' }}>
          {error}
        </p>
      )}
    </div>
  );

  return (
    <div className="booking-animate booking-animate-delay-2" style={{ marginBottom: '24px' }}>
      <FormField
        id="name"
        label="Full Name"
        icon={User}
        placeholder="Enter your full name"
        value={clientDetails.name}
        error={errors.name}
      />

      <FormField
        id="phone"
        label="Phone Number"
        icon={Phone}
        type="tel"
        placeholder="+1 (555) 123-4567"
        value={clientDetails.phone}
        error={errors.phone}
      />

      <FormField
        id="email"
        label="Email"
        icon={Mail}
        type="email"
        placeholder="your@email.com"
        value={clientDetails.email}
        error={errors.email}
        isOptional
      />

      <FormField
        id="notes"
        label="Notes"
        icon={FileText}
        placeholder="Any special requests..."
        value={clientDetails.notes}
        isTextarea
        isOptional
      />
    </div>
  );
}
