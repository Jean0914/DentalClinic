import { useState, useEffect } from 'react';

const TEETH_UPPER = [
  18, 17, 16, 15, 14, 13, 12, 11,
  21, 22, 23, 24, 25, 26, 27, 28
];

const TEETH_LOWER = [
  48, 47, 46, 45, 44, 43, 42, 41,
  31, 32, 33, 34, 35, 36, 37, 38
];

const CONDITIONS = [
  { value: 'healthy', label: 'Sano', color: '#10B981', bg: '#D1FAE5' },
  { value: 'caries', label: 'Caries', color: '#EF4444', bg: '#FEE2E2' },
  { value: 'crown', label: 'Corona', color: '#3B82F6', bg: '#DBEAFE' },
  { value: 'extracted', label: 'Ausente', color: '#6B7280', bg: '#F3F4F6' },
  { value: 'root-canal', label: 'Endodoncia', color: '#8B5CF6', bg: '#EDE9FE' }
];

export default function Odontograma({ patient, onUpdate }) {
  const [teethState, setTeethState] = useState({});

  useEffect(() => {
    if (patient && patient.odontogram) {
      try {
        setTeethState(JSON.parse(patient.odontogram));
      } catch (e) {
        setTeethState({});
      }
    } else {
      setTeethState({});
    }
  }, [patient]);

  const handleToothChange = (toothNum, condition) => {
    const nextState = { ...teethState, [toothNum]: condition };
    setTeethState(nextState);
    if (onUpdate) {
      onUpdate({ ...patient, odontogram: JSON.stringify(nextState) });
    }
  };

  const getToothStyle = (num) => {
    const condKey = teethState[num] || 'healthy';
    const cond = CONDITIONS.find(c => c.value === condKey) || CONDITIONS[0];
    return {
      border: `2px solid ${cond.color}`,
      background: cond.bg,
      color: cond.color,
      borderRadius: '8px',
      padding: '8px',
      textAlign: 'center',
      cursor: 'pointer',
      userSelect: 'none',
      transition: 'all 0.2s',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px',
      minWidth: '55px'
    };
  };

  const renderTooth = (num) => {
    const currentCond = teethState[num] || 'healthy';
    return (
      <div key={num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={getToothStyle(num)} onClick={() => {
          // Cycle through conditions
          const currentIndex = CONDITIONS.findIndex(c => c.value === currentCond);
          const nextIndex = (currentIndex + 1) % CONDITIONS.length;
          handleToothChange(num, CONDITIONS[nextIndex].value);
        }}>
          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#4B5563' }}>#{num}</span>
          <span style={{ fontSize: '20px' }}>🦷</span>
          <span style={{ fontSize: '10px', fontWeight: '600' }}>
            {CONDITIONS.find(c => c.value === currentCond)?.label}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '24px', marginBottom: '20px' }}>
      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '700', color: '#0F172A' }}>Odontograma Interactivo</h3>
      <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748B' }}>
        Haz clic en cada diente para cambiar su estado (Sano, Caries, Corona, Ausente, Endodoncia). Los cambios se guardan automáticamente.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px', background: '#F8FAFC', padding: '12px', borderRadius: '8px' }}>
        <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569', marginRight: '8px' }}>Leyenda:</span>
        {CONDITIONS.map(c => (
          <div key={c.value} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: c.bg, border: `1px solid ${c.color}` }}></span>
            <span style={{ fontWeight: '500', color: '#334155' }}>{c.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Upper Arc */}
        <div>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Arcada Superior (Dientes de 18 a 28)
          </div>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
            {TEETH_UPPER.map(renderTooth)}
          </div>
        </div>

        <hr style={{ border: '0', borderTop: '1px dashed #E2E8F0', margin: '0' }} />

        {/* Lower Arc */}
        <div>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#64748B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Arcada Inferior (Dientes de 48 a 38)
          </div>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
            {TEETH_LOWER.map(renderTooth)}
          </div>
        </div>
      </div>
    </div>
  );
}
