import React, { Fragment, useRef, useState, useLayoutEffect } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { createPortal } from 'react-dom';
import {
  ChevronDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowUpOnSquareIcon,
  EyeSlashIcon,
} from '@heroicons/react/24/outline';

// Positioner component to handle coordinate calculations correctly
const DropdownPositioner = ({ buttonRef, children }) => {
  const [coords, setCoords] = useState({ top: 0, left: 0, shouldFlipUp: false });

  useLayoutEffect(() => {
    const updatePosition = () => {
      if (buttonRef.current) {
        const buttonRect = buttonRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const dropdownHeight = 200; // Approximate dropdown height
        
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
      {React.Children.map(children, child => 
        React.cloneElement(child, { shouldFlipUp: coords.shouldFlipUp })
      )}
    </div>,
    document.body
  );
};

const ActionsDropdown = ({ 
  announcement, 
  onViewDetails,
  onEdit,
  onToggleStatus,
  onDelete,
  deletingAnnouncementId,
  loading
}) => {
  const buttonRef = useRef(null);

  const getMenuItems = () => {
    const items = [
      {
        label: 'View Details',
        icon: EyeIcon,
        onClick: () => onViewDetails?.(announcement),
        className: 'text-gray-700 hover:bg-blue-50 hover:text-blue-700',
      },
      {
        label: announcement.status === 'posted' ? 'Hide' : 'Publish',
        icon: announcement.status === 'posted' ? EyeSlashIcon : ArrowUpOnSquareIcon,
        onClick: () => onToggleStatus?.(announcement.id),
        className: announcement.status === 'posted' 
          ? 'text-gray-700 hover:bg-orange-50 hover:text-orange-700'
          : 'text-gray-700 hover:bg-green-50 hover:text-green-700',
      },
      {
        label: 'Edit',
        icon: PencilIcon,
        onClick: () => onEdit?.(announcement),
        className: 'text-gray-700 hover:bg-yellow-50 hover:text-yellow-700',
      },
      {
        label: 'Delete',
        icon: TrashIcon,
        onClick: () => onDelete?.(announcement.id),
        className: 'text-gray-700 hover:bg-red-50 hover:text-red-700',
        disabled: deletingAnnouncementId === announcement.id || loading,
      },
    ];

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
                              {item.label === 'Delete' && deletingAnnouncementId === announcement.id ? (
                                <>
                                  <div className="mr-3 h-5 w-5 flex-shrink-0 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                  <span className="flex-1 text-left">Deleting...</span>
                                </>
                              ) : (
                                <>
                                  <item.icon
                                    className={`mr-3 h-5 w-5 flex-shrink-0 ${
                                      item.disabled
                                        ? 'text-gray-300'
                                        : 'text-gray-400 group-hover:text-current'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="flex-1 text-left">{item.label}</span>
                                </>
                              )}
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

