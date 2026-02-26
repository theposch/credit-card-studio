import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { ColorPickerPopover } from '@/components/ui/ColorPickerPopover'
import { useMaterialStore, useMagStripeStore } from '@/stores'
import { MAG_STRIPE_FINISHES } from '@/constants/magStripeDimensions'
import type { MagStripeFinish } from '@/constants/magStripeDimensions'

/**
 * Surface Colors Section
 *
 * Color pickers for Front, Back, and Core card surfaces, plus all
 * Mag Stripe appearance controls (color, visibility, finish, material).
 * When a texture is active, Front and Back pickers act as tint controls.
 */
export function SurfaceColorsSection() {
  const {
    surfaces,
    textures,
    setSurfaceColor,
    setTextureTint,
  } = useMaterialStore()

  const {
    color: stripeColor,
    finish: stripeFinish,
    metalness,
    roughness,
    visible: stripeVisible,
    setColor: setStripeColor,
    setFinish: setStripeFinish,
    setMetalness,
    setRoughness,
    toggleVisible: toggleStripeVisible,
  } = useMagStripeStore()

  const hasTexture = !!textures.front.presetId

  return (
    <div>
      <h4 className="text-xs font-medium text-muted-foreground mb-3">
        Surface Colors {hasTexture && '(Tint)'}
      </h4>
      <div className="space-y-3">
        <ColorPickerPopover
          value={
            hasTexture
              ? textures.front.tintColor
              : (surfaces.front.color ?? '#4a90e2')
          }
          onChange={
            hasTexture
              ? (color) => {
                  setTextureTint('front', color)
                  setTextureTint('back', color)
                }
              : (color) => setSurfaceColor('front', color)
          }
          label={hasTexture ? 'Front & Back (Tint)' : 'Front'}
        />

        {!hasTexture && (
          <ColorPickerPopover
            value={surfaces.back.color ?? '#4a90e2'}
            onChange={(color) => setSurfaceColor('back', color)}
            label="Back"
          />
        )}

        <ColorPickerPopover
          value={surfaces.core.color ?? '#0a0a0a'}
          onChange={(color) => setSurfaceColor('core', color)}
          label="Core (Edges)"
        />
      </div>

      {/* Mag Stripe */}
      <div className="border-t border-border/50 mt-4 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-medium text-muted-foreground">
            Mag Stripe
          </h4>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="stripe-visible"
              checked={stripeVisible}
              onCheckedChange={toggleStripeVisible}
            />
            <Label htmlFor="stripe-visible" className="text-[10px] cursor-pointer">
              Visible
            </Label>
          </div>
        </div>

        <div className="space-y-3">
          <ColorPickerPopover
            value={stripeColor}
            onChange={setStripeColor}
            label="Color"
            disabled={!stripeVisible}
          />

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">
              Finish
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(MAG_STRIPE_FINISHES) as MagStripeFinish[]).map((key) => (
                <Button
                  key={key}
                  variant={stripeFinish === key ? 'default' : 'outline'}
                  onClick={() => setStripeFinish(key)}
                  className="text-xs h-9"
                  disabled={!stripeVisible}
                >
                  {MAG_STRIPE_FINISHES[key].displayName}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Metalness: {(metalness * 100).toFixed(0)}%
            </Label>
            <Slider
              value={[metalness * 100]}
              max={100}
              step={1}
              onValueChange={(vals) => vals[0] != null && setMetalness(vals[0] / 100)}
              disabled={!stripeVisible}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>Plastic</span>
              <span>Metal</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">
              Roughness: {(roughness * 100).toFixed(0)}%
            </Label>
            <Slider
              value={[roughness * 100]}
              max={100}
              step={1}
              onValueChange={(vals) => vals[0] != null && setRoughness(vals[0] / 100)}
              disabled={!stripeVisible}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground/70">
              <span>Mirror</span>
              <span>Matte</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
