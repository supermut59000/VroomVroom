import { useEffect, useCallback, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { MapPin, Loader2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useVehicle } from '@/hooks/use-vehicles'
import {
  useCreateFuelEntry,
  useLatestFuelEntry,
  useStationSuggestions,
  useAllFuelEntries,
} from '@/hooks/use-fuel-entries'
import { isTourActive } from '@/lib/tutorial'
import {
  useFlexfuelConversion,
  useCreateE10ReferencePrice,
  useE10ReferencePrices,
} from '@/hooks/use-flexfuel'
import { useGeolocation } from '@/hooks/use-geolocation'
import { useOffline } from '@/hooks/use-offline'
import { ApiError } from '@/lib/api'
import { isFuelTypeCompatible } from '@/lib/constants'
import { NearbyStationsList } from './NearbyStationsList'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import type { StationPrices } from '@/hooks/use-nearby-stations'
import { DateSelect } from '@/components/ui/date-select'

const schema = z.object({
  fueling_date: z.string().min(1, 'Date requise'),
  odometer_reading: z.coerce.number().int().min(0, 'Compteur requis'),
  liters: z.coerce.number().positive('Quantité requise'),
  price_per_liter: z.coerce.number().positive('Prix requis'),
  fuel_type: z.enum(['essence', 'sp98', 'diesel', 'electrique', 'hybride', 'gpl', 'e85']),
  is_full_tank: z.boolean(),
  station_name: z.string().optional().or(z.literal('')),
  location: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
})

type FormData = z.infer<typeof schema>

interface FuelAddDialogProps {
  vehicleId: number | null
  onClose: () => void
  // Non-modal pendant le tutoriel : un dialog Radix modal rend le reste de la
  // page `inert` → l'overlay du guide et son bouton « Suivant » ne seraient
  // plus cliquables.
  modal?: boolean
}

export function FuelAddDialog({ vehicleId, onClose, modal = true }: FuelAddDialogProps) {
  const { data: vehicle } = useVehicle(vehicleId)
  const { data: latestEntry } = useLatestFuelEntry(vehicleId)
  const { data: stations } = useStationSuggestions(vehicleId)
  const { data: allEntries } = useAllFuelEntries(vehicleId)
  const { data: flexfuelConversion } = useFlexfuelConversion(vehicleId)
  const createFuelEntry = useCreateFuelEntry()
  const geo = useGeolocation()
  const { isOnline, addToQueue } = useOffline()

  const isFlexfuel = !!flexfuelConversion
  const createE10Price = useCreateE10ReferencePrice()
  const { data: e10Prices } = useE10ReferencePrices(isFlexfuel)
  // E10 price of the station picked in NearbyStationsList — auto-recorded as a
  // global E10 reference on E85 fills so the rentability calc stays fed.
  const stationE10PriceRef = useRef<number | null>(null)

  const form = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      fueling_date: new Date().toISOString().split('T')[0],
      odometer_reading: '' as unknown as number,
      liters: '' as unknown as number,
      price_per_liter: '' as unknown as number,
      fuel_type: 'essence',
      is_full_tank: true,
      station_name: '',
      location: '',
      notes: '',
    },
  })

  // Auto-fill fuel_type from last fill
  useEffect(() => {
    if (latestEntry?.fuel_type) {
      form.setValue('fuel_type', latestEntry.fuel_type as FormData['fuel_type'])
    } else if (vehicle?.fuel_type) {
      form.setValue('fuel_type', vehicle.fuel_type as FormData['fuel_type'])
    }
  }, [latestEntry, vehicle, form])

  const liters = form.watch('liters')
  const pricePerLiter = form.watch('price_per_liter')
  const totalCost = liters && pricePerLiter ? (liters * pricePerLiter).toFixed(2) : '0.00'

  const selectedFuelType = form.watch('fuel_type')
  const fuelTypeMismatch =
    !isFlexfuel &&
    vehicle?.fuel_type &&
    selectedFuelType &&
    !isFuelTypeCompatible(vehicle.fuel_type, selectedFuelType)

  // Compteur identique ou inférieur : confirmation thémée (window.confirm s'affichait
  // en boîte système blanche hors design sur Android), formulaire gardé en attente.
  // Un compteur inférieur doit remonter au backend comme allow_odometer_decrease,
  // sinon la confirmation est un mensonge et la création 422 de toute façon.
  const [pendingFill, setPendingFill] = useState<{
    message: string
    data: FormData
    allowDecrease: boolean
  } | null>(null)

  const onSubmit = async (data: FormData) => {
    if (!vehicleId) return

    if (latestEntry && data.odometer_reading < latestEntry.odometer_reading) {
      setPendingFill({
        message: 'Le compteur est inférieur au dernier relevé. Continuer ?',
        data,
        allowDecrease: true,
      })
      return
    }
    if (latestEntry && data.odometer_reading === latestEntry.odometer_reading) {
      setPendingFill({
        message: 'Le compteur est identique au dernier relevé. Continuer ?',
        data,
        allowDecrease: false,
      })
      return
    }

    await commitFill(data, false)
  }

  const commitFill = async (data: FormData, allowOdometerDecrease: boolean) => {
    if (!vehicleId) return

    const payload = {
      vehicle_id: vehicleId,
      fuel_type: data.fuel_type,
      liters: data.liters,
      price_per_liter: data.price_per_liter,
      odometer_reading: data.odometer_reading,
      fueling_date: data.fueling_date,
      is_full_tank: data.is_full_tank,
      station_name: data.station_name || null,
      location: data.location || null,
      latitude: geo.latitude,
      longitude: geo.longitude,
      notes: data.notes || null,
      client_request_id: crypto.randomUUID(),
      allowOdometerDecrease,
      // Stash the E10 reference price seen at the pump: the online-only
      // capture branch can't run for queued fills, so sync records it.
      e10Price: isFlexfuel && data.fuel_type === 'e85' ? stationE10PriceRef.current : null,
    }

    if (!isOnline) {
      addToQueue({ kind: 'fuel-create', data: payload })
      toast.info('Plein enregistré hors-ligne, sera synchronisé au retour de la connexion')
      form.reset()
      geo.reset()
      onClose()
      return
    }

    try {
      await createFuelEntry.mutateAsync(payload)
      toast.success('Plein ajouté avec succès')

      // Best-effort E10 reference auto-capture (one per date, E85 fills only).
      // e10Prices must be LOADED to dedup — while undefined, skip rather than
      // risk inserting a duplicate for the same date.
      const e10Price = stationE10PriceRef.current
      if (
        isFlexfuel &&
        data.fuel_type === 'e85' &&
        e10Price != null &&
        e10Prices != null &&
        !e10Prices.some((p) => p.reference_date === data.fueling_date)
      ) {
        try {
          await createE10Price.mutateAsync({
            reference_date: data.fueling_date,
            price_per_liter: e10Price,
            notes: `Auto : ${data.station_name || 'station proche'}`,
          })
          toast.info(`Prix E10 de référence enregistré : ${e10Price.toFixed(3)} €/L`)
        } catch {
          // reference price is a bonus, never block the fill
        }
      }

      stationE10PriceRef.current = null
      form.reset()
      geo.reset()
      onClose()
    } catch (e) {
      // ApiError = the server received and rejected the entry — show why.
      // Anything else (timeout, DNS, connection refused) = server unreachable
      // even though navigator.onLine is true (LTE up, homelab down): queue it
      // instead of losing the fill.
      if (e instanceof ApiError) {
        toast.error(e.message)
      } else {
        addToQueue({ kind: 'fuel-create', data: payload })
        toast.info('Serveur injoignable : plein mis en file d\'attente, synchronisation automatique')
        form.reset()
        geo.reset()
        onClose()
      }
    }
  }

  const handleStationSelect = useCallback(
    (stationName: string, location: string, price: number | null, prices?: StationPrices) => {
      form.setValue('station_name', stationName)
      form.setValue('location', location)
      if (price != null) form.setValue('price_per_liter', price)
      stationE10PriceRef.current = prices?.e10 ?? null
    },
    [form],
  )

  const open = vehicleId !== null

  return (
    <>
    <Dialog open={open} modal={modal} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="flex max-h-[90vh] flex-col sm:max-w-lg"
        // Pendant le tutoriel : pas d'auto-focus du premier champ (le clavier
        // s'ouvrirait et ferait bouger la page sous la bulle du guide).
        onOpenAutoFocus={(e) => {
          if (isTourActive()) e.preventDefault()
        }}
      >
        <DialogHeader>
          <DialogTitle>Ajouter un plein</DialogTitle>
          {vehicle && (
            <p className="text-sm text-muted-foreground">
              {vehicle.brand} {vehicle.model} ({vehicle.year}) · {vehicle.license_plate}
            </p>
          )}
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">

          {/* Date sur sa propre ligne (jour / mois / annee) */}
          <div className="space-y-2">
            <Label htmlFor="fuel-date">Date *</Label>
            <DateSelect
              name="Date"
              value={form.watch('fueling_date')}
              onValueChange={(v) => form.setValue('fueling_date', v, { shouldValidate: true })}
            />
          </div>
          {/* Compteur + GPS */}
          <div className="grid grid-cols-[1fr_auto] gap-2 items-end">
            <div className="space-y-2">
              <Label htmlFor="fuel-odometer">
                Compteur *
                {latestEntry && (
                  <span className="ml-1 text-xs text-muted-foreground">
                    ({latestEntry.odometer_reading.toLocaleString('fr-FR')})
                  </span>
                )}
              </Label>
              <Input id="fuel-odometer" type="number" {...form.register('odometer_reading')} />
            </div>
            <Button
              type="button"
              variant={geo.status === 'success' ? 'default' : 'outline'}
              size="icon"
              onClick={geo.capture}
              disabled={geo.status === 'loading'}
              title="Capturer ma position GPS"
              aria-label="Capturer ma position GPS"
            >
              {geo.status === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4" />
              )}
            </Button>
          </div>
          {geo.status === 'error' && (
            <p className="text-xs text-destructive">{geo.error}</p>
          )}

          {/* Nearby stations list (appears after GPS capture) */}
          {geo.status === 'success' && geo.latitude != null && geo.longitude != null && (
            <NearbyStationsList
              latitude={geo.latitude}
              longitude={geo.longitude}
              fuelType={form.watch('fuel_type')}
              historyEntries={allEntries?.filter(
                (e) => e.latitude != null && e.longitude != null && e.station_name,
              )}
              autoSelect
              onSelect={handleStationSelect}
            />
          )}

          {/* Fuel type — always shown, pre-filled from last fill */}
          <div className="space-y-2">
            <Label>Type de carburant *</Label>
            <Select
              value={form.watch('fuel_type')}
              onValueChange={(v) => form.setValue('fuel_type', v as FormData['fuel_type'])}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Essence</SelectLabel>
                  <SelectItem value="essence">SP95-E10</SelectItem>
                  <SelectItem value="sp98">SP98-E5</SelectItem>
                </SelectGroup>
                {isFlexfuel ? (
                  <SelectGroup>
                    <SelectLabel>FlexFuel</SelectLabel>
                    <SelectItem value="e85">E85</SelectItem>
                  </SelectGroup>
                ) : (
                  <SelectGroup>
                    <SelectLabel>Autres</SelectLabel>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="gpl">GPL</SelectItem>
                    <SelectItem value="electrique">Électrique</SelectItem>
                    <SelectItem value="hybride">Hybride</SelectItem>
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
          </div>

          {fuelTypeMismatch && (
            <p className="rounded-md border border-[var(--tag-partial-text)]/30 bg-[var(--tag-partial-bg)] px-3 py-2 text-xs text-[var(--tag-partial-text)]">
              ⚠ Le type sélectionné ({selectedFuelType}) diffère du carburant enregistré du véhicule ({vehicle?.fuel_type}).
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fuel-liters">Litres *</Label>
              <Input id="fuel-liters" type="number" step="0.01" {...form.register('liters')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fuel-price">Prix/L (&euro;) *</Label>
              <Input id="fuel-price" type="number" step="0.001" {...form.register('price_per_liter')} />
            </div>
            <div className="space-y-2">
              <Label>Total</Label>
              <Input value={`${totalCost} €`} disabled className="font-medium" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="fuel-full-tank"
              checked={form.watch('is_full_tank')}
              onCheckedChange={(checked) => form.setValue('is_full_tank', checked === true)}
            />
            <Label htmlFor="fuel-full-tank" className="cursor-pointer">
              Plein complet
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="fuel-station">Station</Label>
            <Input
              id="fuel-station"
              list="station-suggestions"
              {...form.register('station_name')}
            />
            {stations && stations.length > 0 && (
              <datalist id="station-suggestions">
                {stations.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="fuel-location">Localisation</Label>
            <Input id="fuel-location" {...form.register('location')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fuel-notes">Notes</Label>
            <Textarea id="fuel-notes" {...form.register('notes')} rows={2} />
          </div>

          </div>

          <DialogFooter className="border-t pt-4 mt-4 shrink-0">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={createFuelEntry.isPending}
              data-tour="fuel-submit"
            >
              {createFuelEntry.isPending ? 'Ajout...' : 'Ajouter'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <ConfirmDialog
      message={pendingFill?.message ?? null}
      onCancel={() => setPendingFill(null)}
      onConfirm={async () => {
        if (!pendingFill) return
        const { data, allowDecrease } = pendingFill
        setPendingFill(null)
        await commitFill(data, allowDecrease)
      }}
    />
    </>
  )
}
