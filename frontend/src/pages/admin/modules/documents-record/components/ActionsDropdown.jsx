import React, { Fragment, useRef, useState, useLayoutEffect } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { createPortal } from 'react-dom';
import {
  ChevronDownIcon,
  EyeIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  XCircleIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ArrowDownTrayIcon,
  GiftIcon,
} from '@heroicons/react/24/outline';

// Positioner component to handle coordinate calculations correctly
const DropdownPositioner = ({ buttonRef, children }) => {
  const [coords, setCoords] = useState({ top: 0, left: 0, shouldFlipUp: false });

  useLayoutEffect(() => {
    const updatePosition = () => {
      if (buttonRef.current) {
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const dropdownHeight = 320; // Approximate dropdown height
        
        const wouldOverflow = buttonRect.bottom + dropdownHeight > viewportHeight;
        
        setCoords({
          top: wouldOverflow ? buttonRect.top - dropdownHeight : buttonRect.bottom + 4,
          left: buttonRect.right - 224, // 224px = w-56 (14rem)
          shouldFlipUp: wouldOverflow
        });
      }
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [buttonRef]);

  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        zIndex: 9999,
      }}
    >
      {/* Pass flip state to children if needed via cloning or context, 
          but here we'll just handle the positioning */}
      {React.Children.map(children, child => 
        React.cloneElement(child, { shouldFlipUp: coords.shouldFlipUp })
      )}
    </div>,
    document.body
  );
};

const ActionsDropdown = ({ 
  record, 
  activeTab, 
  onViewDetails, 
  onEditRecord,
  onApprove,
  onDeny,
  onConfirmPayment,
  onMarkAsFree,
  onGeneratePdf, 
  onViewPdf, 
  onDownloadPdf, 
  onGenerateReceipt,
  onDownloadReceipt,
  confirmingPayment,
  markingAsFree,
  generatingPdf 
}) => {
  const buttonRef = useRef(null);

  const getMenuItems = () => {
    const items = [
      {
        label: 'View Details',
        icon: EyeIcon,
        onClick: () => onViewDetails?.(record),
        className: 'text-gray-700 hover:bg-blue-50 hover:text-blue-700',
      },
    ];

    if (activeTab === 'requests' && record.status === 'Pending') {
      items.push({
        label: 'Approve Request',
        icon: CheckCircleIcon,
        onClick: () => onApprove?.(record),
        className: 'text-gray-700 hover:bg-green-50 hover:text-green-700',
      });
      items.push({
        label: 'Deny Request',
        icon: XCircleIcon,
        onClick: () => onDeny?.(record),
        className: 'text-gray-700 hover:bg-red-50 hover:text-red-700',
      });
    }

    if (activeTab === 'requests') {
      items.push({
        label: 'Edit Record',
        icon: PencilSquareIcon,
        onClick: () => onEditRecord?.(record),
        className: 'text-gray-700 hover:bg-yellow-50 hover:text-yellow-700',
      });
    }

    if (activeTab === 'requests' && record.status === 'Processing' && record.paymentStatus === 'unpaid') {
      if (record.paymentAmount && record.paymentAmount > 0) {
        items.push({
          label: `Confirm Payment (₱${parseFloat(record.paymentAmount).toFixed(2)})`,
          icon: CurrencyDollarIcon,
          onClick: () => onConfirmPayment?.(record),
          className: 'text-gray-700 hover:bg-green-50 hover:text-green-700',
          disabled: confirmingPayment === record.id,
        });
      } else if (!record.paymentAmount || record.paymentAmount === 0) {
        items.push({
          label: 'Mark as Free',
          icon: GiftIcon,
          onClick: () => onMarkAsFree?.(record),
          className: 'text-gray-700 hover:bg-blue-50 hover:text-blue-700',
          disabled: markingAsFree === record.id,
        });
      }
    }

    const recordStatus = (record.status || '').toLowerCase();
    const hasPdfPath = !!(record.pdfPath || record.pdf_path);
    
    if (recordStatus === 'approved' || recordStatus === 'processing') {
      if (!hasPdfPath) {
        items.push({
          label: 'Generate PDF',
          icon: DocumentTextIcon,
          onClick: () => onGeneratePdf?.(record),
          className: 'text-gray-700 hover:bg-green-50 hover:text-green-700',
          disabled: generatingPdf === record.id,
        });
      } else {
        items.push({
          label: 'View PDF',
          icon: EyeIcon,
          onClick: () => onViewPdf?.(record),
          className: 'text-gray-700 hover:bg-blue-50 hover:text-blue-700',
        });
        items.push({
          label: 'Download PDF',
          icon: ArrowDownTrayIcon,
          onClick: () => onDownloadPdf?.(record),
          className: 'text-gray-700 hover:bg-indigo-50 hover:text-indigo-700',
        });
      }
    }

    if (record.paymentStatus && record.paymentStatus.toLowerCase() === 'paid' && 
        record.paidDocument?.receipt_number) {
      items.push({
        label: `Download Receipt (${record.paidDocument.receipt_number})`,
        icon: ArrowDownTrayIcon,
        onClick: () => onDownloadReceipt?.(record),
        className: 'text-gray-700 hover:bg-green-50 hover:text-green-700',
      });
    }

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <Menu as="div" className="relative inline-block text-left">
      {({ open }) => (
        <>
          <Menu.Button
            ref={buttonRef}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100 text-gray-600 hover:text-gray-800 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 shadow-sm hover:shadow-md"
            aria-label="More actions"
          >
            <ChevronDownIcon className="w-5 h-5" />
          </Menu.Button>

          {open && (
            <DropdownPositioner buttonRef={buttonRef}>
              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-150"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                {/* We use a render prop here to receive the shouldFlipUp state from Positioner */}
                {({ shouldFlipUp }) => (
                  <Menu.Items
                    className={`w-56 rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden ${
                      shouldFlipUp ? 'origin-bottom-right' : 'origin-top-right'
                    }`}
                    static
                  >
                    <div className="py-1">
                      {menuItems.map((item) => (
                        <Menu.Item key={item.label} disabled={item.disabled}>
                          {({ active }) => (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (!item.disabled) {
                                  item.onClick();
                                }
                              }}
                              disabled={item.disabled}
                              className={`${
                                item.className
                              } group flex items-center w-full px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                                active ? 'translate-x-1' : ''
                              } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                              <item.icon
                                className={`mr-3 h-5 w-5 flex-shrink-0 ${
                                  item.disabled
                                    ? 'text-gray-300'
                                    : 'text-gray-400 group-hover:text-current'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="flex-1 text-left">{item.label}</span>
                            </button>
                          )}
                        </Menu.Item>
                      ))}
                    </div>
                  </Menu.Items>
                )}
              </Transition>
            </DropdownPositioner>
          )}
        </>
      )}
    </Menu>
  );
};

export default ActionsDropdown;
