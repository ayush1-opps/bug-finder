import { Fragment, useRef } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  isLoading = false,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  const variantStyles = {
    danger: { icon: 'bg-red-100 dark:bg-red-900/20 text-red-600', btn: 'bg-red-600 hover:bg-red-700 text-white' },
    warning: { icon: 'bg-amber-100 dark:bg-amber-900/20 text-amber-600', btn: 'bg-amber-600 hover:bg-amber-700 text-white' },
    info: { icon: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600', btn: 'bg-blue-600 hover:bg-blue-700 text-white' },
  };

  const styles = variantStyles[variant];

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose} initialFocus={cancelRef}>
        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className="w-full max-w-md bg-white dark:bg-surface-900 rounded-2xl shadow-xl p-6">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${styles.icon} flex-shrink-0`}>
                    <ExclamationTriangleIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <Dialog.Title className="text-lg font-semibold text-surface-900 dark:text-white">{title}</Dialog.Title>
                    <p className="mt-2 text-sm text-surface-500 dark:text-surface-400">{message}</p>
                  </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <button ref={cancelRef} onClick={onClose} disabled={isLoading} className="btn-secondary px-4 py-2 text-sm">
                    {cancelText}
                  </button>
                  <button onClick={onConfirm} disabled={isLoading} className={`btn px-4 py-2 text-sm ${styles.btn}`}>
                    {isLoading ? 'Processing...' : confirmText}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
