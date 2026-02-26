import { useState } from 'react'
import { CreditCard as CreditCardIcon } from 'lucide-react'
import { AccordionSection } from '@/components/ui/AccordionSection'
import { MaterialPresetsSection } from './surface/MaterialPresetsSection'
import { SurfaceColorsSection } from './surface/SurfaceColorsSection'
import { TextureSection } from './surface/TextureSection'
import { MaterialPropertiesSection } from './surface/MaterialPropertiesSection'
import { CardSection } from './surface/CardSection'

type Section = 'materials' | 'card'

/**
 * Surface Panel
 * 
 * Combines material and card settings into a single organized view
 * Uses accordion sections for logical grouping
 */
export function SurfacePanel() {
  const [openSections, setOpenSections] = useState<Section[]>(['materials', 'card'])

  const toggleSection = (section: Section) => {
    setOpenSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    )
  }

  return (
    <div className="p-4">
      {/* Materials Section */}
      <AccordionSection
        icon={<CreditCardIcon size={16} />}
        title="Materials"
        isOpen={openSections.includes('materials')}
        onToggle={() => toggleSection('materials')}
      >
        <div className="space-y-4">
          <MaterialPresetsSection />

          <SurfaceColorsSection />

          {/* Divider */}
          <div className="border-t border-border/50 my-4" />

          <TextureSection />

          {/* Divider */}
          <div className="border-t border-border/50 my-4" />

          <MaterialPropertiesSection />
        </div>
      </AccordionSection>

      {/* Card Section */}
      <AccordionSection
        icon={<CreditCardIcon size={16} />}
        title="Card"
        isOpen={openSections.includes('card')}
        onToggle={() => toggleSection('card')}
      >
        <CardSection />
      </AccordionSection>
    </div>
  )
}
