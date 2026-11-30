import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface ConfirmDialogProps {
  // message null = fermé ; le texte porte lui-même la question
  message: string | null
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  danger?: boolean
}

/**
 * Confirmation thémée (palette + mode nuit) en remplacement de window.confirm(),
 * qui s'affichait en boîte système blanche hors design sur Android.
 */
export function ConfirmDialog({
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Continuer',
  danger = false,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={message != null} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base">{message ?? ''}</AlertDialogTitle>
          <AlertDialogDescription className="sr-only">
            Confirmation requise
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction
            className={danger ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
