import { FlaskConical, Loader2, RefreshCw } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useVehicle } from '@/hooks/use-vehicles'
import { useAllFuelEntries } from '@/hooks/use-fuel-entries'
import { useFlexfuelConversion } from '@/hooks/use-flexfuel'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { BlendCalculator } from './BlendCalculator'

interface BlendCalculatorDialogProps {
  vehicleId: number | null
  onClose: () => void
}

export function BlendCalculatorDialog({ vehicleId, onClose }: BlendCalculatorDialogProps) {
  const { data: vehicle } = useVehicle(vehicleId)
  const { data: entries } = useAllFuelEntries(vehicleId)
  const {
    data: conversion,
    isLoading: conversionLoading,
    isError: conversionError,
    refetch,
  } = useFlexfuelConversion(vehicleId)

  const open = vehicleId !== null

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-[var(--tag-ethanol-text)]" />
            Mélange E85
            {vehicle && (
              <span className="text-sm font-normal text-muted-foreground">
                · {vehicle.brand} {vehicle.model}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        {conversion && (
          <p className="text-xs text-muted-foreground -mt-2 mb-1">
            Cible {conversion.target_ethanol_pct}% &nbsp;· {vehicle?.tank_capacity ?? '?'} L
          </p>
        )}

        {conversionLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement…
          </div>
        ) : conversionError ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <p className="text-sm text-destructive">Erreur lors du chargement de la conversion.</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1 h-4 w-4" />
              Réessayer
            </Button>
          </div>
        ) : !conversion ? (
          <p className="py-4 text-sm text-muted-foreground">
            Aucune conversion FlexFuel enregistrée pour ce véhicule.
          </p>
        ) : vehicle && entries ? (
          <ErrorBoundary>
            <BlendCalculator
              conversion={conversion}
              vehicle={vehicle}
              entries={entries}
              embedded
            />
          </ErrorBoundary>
        ) : (
          <p className="py-4 text-sm text-muted-foreground">Chargement…</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
