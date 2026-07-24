import { useState } from 'react'
import { Layout } from '@/components/Layout'
import { MODULES, type ModuleId } from '@/lib/data'
import { PhotoStudio } from '@/modules/PhotoStudio'
import { StagingStudio } from '@/modules/StagingStudio'
import { VideoStudio } from '@/modules/VideoStudio'
import { MotionStudio } from '@/modules/MotionStudio'
import { AerialStudio } from '@/modules/AerialStudio'
import { Reality3DStudio } from '@/modules/Reality3DStudio'
import { MarketingScenario } from '@/modules/MarketingScenario'
import { InspectionStudio } from '@/modules/InspectionStudio'
import { MediaStudio } from '@/modules/MediaStudio'

function App() {
  const [active, setActive] = useState<ModuleId>('photo')

  const render = () => {
    switch (active) {
      case 'photo': return <PhotoStudio />
      case 'staging': return <StagingStudio />
      case 'video': return <VideoStudio />
      case 'motion': return <MotionStudio />
      case 'aerial': return <AerialStudio />
      case 'reality3d': return <Reality3DStudio />
      case 'marketing': return <MarketingScenario />
      case 'inspection': return <InspectionStudio />
      case 'media': return <MediaStudio onNavigate={(id) => setActive(id as ModuleId)} />
      default: return <PhotoStudio />
    }
  }

  return (
    <Layout active={active} onChange={setActive}>
      {render()}
    </Layout>
  )
}

export default App
