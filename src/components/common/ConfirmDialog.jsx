import { TriangleAlert, CircleHelp } from 'lucide-react'
import ModalDialog from './ModalDialog'
import GlassButton from './GlassButton'

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Ya, hapus',
  cancelLabel = 'Batal',
  tone = 'danger',
  children,
}) {
  const danger = tone === 'danger'
  const Icon = danger ? TriangleAlert : CircleHelp
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="sm"
      title={title}
      description={description}
      icon={
        <span
          className={
            danger
              ? 'grid size-10 place-items-center rounded-full bg-[#EF4444]/14 text-[#FCA5A5] ring-1 ring-inset ring-[#EF4444]/30'
              : 'grid size-10 place-items-center rounded-full bg-[#C85A32]/15 text-[#F2A07D] ring-1 ring-inset ring-[#C85A32]/35'
          }
        >
          <Icon className="size-5" />
        </span>
      }
      footer={
        <>
          <GlassButton variant="ghost" onClick={onClose}>
            {cancelLabel}
          </GlassButton>
          <GlassButton
            data-autofocus
            variant={danger ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm?.()
            }}
          >
            {confirmLabel}
          </GlassButton>
        </>
      }
    >
      {children}
    </ModalDialog>
  )
}
