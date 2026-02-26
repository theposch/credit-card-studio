import { Layout } from './components/layout/Layout'
import { useTextureHydration } from './hooks/useTextureHydration'
import { useAutoSave } from './hooks/useAutoSave'
import { RecoveryDialog } from './components/ui/RecoveryDialog'
import { Toaster } from 'sonner'

function App() {
  useTextureHydration()
  useAutoSave()
  
  return (
    <>
      <Layout />
      <RecoveryDialog />
      <Toaster
        theme="dark"
        position="bottom-right"
        richColors
        closeButton
      />
    </>
  )
}

export default App
