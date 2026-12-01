import { useState } from 'react'
import { Car, Sun, Moon, Fuel, Settings2 } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { StationPricesDialog } from '@/components/fuel/StationPricesDialog'
import { SettingsDialog } from '@/components/layout/SettingsDialog'

export function Header() {
  const { theme, setTheme } = useTheme()
  const [stationPricesOpen, setStationPricesOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <>
      {/* Un SEUL élément de verre couvre la bande de la barre de statut ET le
          header : le backdrop-filter est rogné à la boîte de l'élément, deux
          éléments empilés créaient une coupure visible du flou à leur jonction.
          pt = hauteur de la bande OS (--sat) ; l'horloge/icônes sont dessinées
          par Android au-dessus du WebView, donc restent nettes. */}
      <header className="sticky top-0 z-50 border-b bg-background/95 pt-[var(--sat,env(safe-area-inset-top,0px))] backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Car className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">VroomVroom</h1>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setStationPricesOpen(true)}
              title="Prix des stations proches"
            >
              <Fuel className="h-5 w-5" />
              <span className="sr-only">Prix des stations</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSettingsOpen(true)}
              title="Réglages"
            >
              <Settings2 className="h-5 w-5" />
              <span className="sr-only">Réglages</span>
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleTheme} title="Changer le thème">
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Changer le thème</span>
            </Button>
          </div>
        </div>
      </header>

      <StationPricesDialog
        open={stationPricesOpen}
        onClose={() => setStationPricesOpen(false)}
      />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  )
}
