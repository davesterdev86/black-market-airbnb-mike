import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useModal } from './ModalContext';

interface ModalOverlayProps {
  isOpen: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
}

const ModalOverlay: React.FC<ModalOverlayProps> = ({ isOpen, children, onClick }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          onClick={onClick}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100000000,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const FilterModalOverlay: React.FC<{ isOpen: boolean; children?: React.ReactNode }> = ({
  isOpen,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'block',
        zIndex: 1000000000,
      }}
    >
      {children}
    </div>
  );
};

const ModalContent: React.FC<{
  children: React.ReactNode;
  onClick: (e: React.MouseEvent) => void;
}> = ({ children, onClick }) => {
  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -20, opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      onClick={onClick}
      style={{
        background: 'white',
        borderRadius: '8px',
        overflowY: 'auto',
        position: 'relative',
        maxWidth: '90vw',
        maxHeight: '90vh',
      }}
    >
      {children}
    </motion.div>
  );
};

export const Modal: React.FC = () => {
  const { isOpen, content, closeModal } = useModal();

  if (!isOpen) return null;

  // Check if this is a filter modal by looking at the content type
  const isFilterModal =
    content &&
    typeof content === 'object' &&
    'type' in content &&
    typeof content.type === 'function' &&
    content.type.name?.includes('FilterModal');

  if (isFilterModal) {
    // For filter modals, render directly without any overlay wrapper
    return content;
  }

  // For other modals, render with backdrop
  return (
    <ModalOverlay isOpen={isOpen} onClick={closeModal}>
      <ModalContent onClick={(e: React.MouseEvent) => e.stopPropagation()}>{content}</ModalContent>
    </ModalOverlay>
  );
};
