import React, { useState } from 'react';
import { Lock, Shield } from 'lucide-react';
import LicenseModal from './LicenseModal';

// Wraps any action that requires a license
export default function LicenseGate({ isLicensed, isExpired, children, onAction }) {
  const [showModal, setShowModal] = useState(false);

  if (isLicensed && !isExpired) {
    // Licensed: just call the action
    return React.cloneElement(children, { onClick: onAction });
  }

  // Not licensed: clicking shows license modal
  return (
    <>
      {React.cloneElement(children, {
        onClick: () => setShowModal(true),
        title: isExpired ? 'License expired — click to renew' : 'License required',
      })}
      {showModal && <LicenseModal onClose={() => setShowModal(false)} />}
    </>
  );
}
