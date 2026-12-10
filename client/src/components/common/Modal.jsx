import { HiX } from 'react-icons/hi';

export default function Modal({ isOpen, onClose, title, children, maxWidth }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={maxWidth ? { maxWidth } : {}} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}><HiX /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
