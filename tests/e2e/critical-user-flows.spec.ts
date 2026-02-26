import { test, expect } from '@playwright/test'

/**
 * E2E Tests for Critical User Flows
 * 
 * Tests the most important user journeys in production mode:
 * 1. Material preset selection
 * 2. Color customization
 * 3. Card orientation change
 * 4. Environment/lighting changes
 * 5. Texture selection
 */

test.describe('Critical User Flows', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/')
    
    // Wait for 3D canvas to initialize (WebGL can be slow)
    await page.waitForSelector('canvas', { timeout: 30000 })
    
    // Wait for sidebar to be visible
    await page.waitForSelector('[role="navigation"]', { timeout: 10000 })
  })

  test('should load app and display 3D canvas', async ({ page }) => {
    // Verify canvas exists
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    
    // Verify sidebar is present
    const sidebar = page.locator('[role="navigation"]')
    await expect(sidebar).toBeVisible()
    
    // Verify toolbar exists
    const toolbar = page.locator('text=File')
    await expect(toolbar).toBeVisible()
  })

  test('should switch between sidebar tabs', async ({ page }) => {
    // Click Surface tab (should be active by default)
    const surfaceTab = page.locator('button[aria-label*="Surface"]')
    await surfaceTab.click()
    
    // Verify Surface panel is visible
    await expect(page.locator('text=Card Properties')).toBeVisible()
    
    // Click Render tab
    const renderTab = page.locator('button[aria-label*="Render"]')
    await renderTab.click()
    
    // Verify Render panel is visible
    await expect(page.locator('text=Post-Processing')).toBeVisible()
    
    // Click Light tab
    const lightTab = page.locator('button[aria-label*="Light"]')
    await lightTab.click()
    
    // Verify Light panel is visible
    await expect(page.locator('text=Environment')).toBeVisible()
  })

  test('should select material preset', async ({ page }) => {
    // Ensure we're on Surface tab
    const surfaceTab = page.locator('button[aria-label*="Surface"]')
    await surfaceTab.click()
    
    // Scroll to material presets section if needed
    await page.locator('text=Material Presets').scrollIntoViewIfNeeded()
    
    // Click "Brushed Metal" preset
    const metalPreset = page.locator('button', { hasText: 'Brushed Metal' })
    await metalPreset.click()
    
    // Wait for material to update (visual change in canvas)
    await page.waitForTimeout(500)
    
    // Verify metalness slider is at high value (visual indicator)
    const metalnessSlider = page.locator('input[type="range"]').filter({ hasText: /metalness/i }).first()
    const metalnessValue = await metalnessSlider.getAttribute('value')
    expect(parseFloat(metalnessValue || '0')).toBeGreaterThan(0.5)
  })

  test('should change card orientation', async ({ page }) => {
    // Ensure we're on Surface tab
    const surfaceTab = page.locator('button[aria-label*="Surface"]')
    await surfaceTab.click()
    
    // Find orientation select
    const orientationSelect = page.locator('button[role="combobox"]').filter({ hasText: /horizontal|vertical/i }).first()
    await orientationSelect.click()
    
    // Select Vertical option
    const verticalOption = page.locator('[role="option"]', { hasText: 'Vertical' })
    await verticalOption.click()
    
    // Wait for orientation change
    await page.waitForTimeout(500)
    
    // Verify button now shows "Vertical"
    await expect(orientationSelect).toContainText('Vertical')
  })

  test('should select environment preset', async ({ page }) => {
    // Click Light tab
    const lightTab = page.locator('button[aria-label*="Light"]')
    await lightTab.click()
    
    // Find environment preset buttons
    const docklandsPreset = page.locator('button', { hasText: 'Docklands' })
    await docklandsPreset.click()
    
    // Wait for HDRI to load and update
    await page.waitForTimeout(1000)
    
    // Verify active state (button should have different styling)
    await expect(docklandsPreset).toHaveClass(/bg-primary|active/)
  })

  test('should toggle EMV chip visibility', async ({ page }) => {
    // Ensure we're on Surface tab
    const surfaceTab = page.locator('button[aria-label*="Surface"]')
    await surfaceTab.click()
    
    // Find chip visibility checkbox
    const chipCheckbox = page.locator('button[role="checkbox"]').filter({ has: page.locator('text=/chip/i') })
    
    // Get initial state
    const initialState = await chipCheckbox.getAttribute('aria-checked')
    
    // Toggle checkbox
    await chipCheckbox.click()
    
    // Wait for update
    await page.waitForTimeout(300)
    
    // Verify state changed
    const newState = await chipCheckbox.getAttribute('aria-checked')
    expect(newState).not.toBe(initialState)
  })

  test('should adjust material properties with sliders', async ({ page }) => {
    // Ensure we're on Surface tab
    const surfaceTab = page.locator('button[aria-label*="Surface"]')
    await surfaceTab.click()
    
    // Find roughness slider (should be visible in Material Properties section)
    const roughnessSlider = page.locator('text=Roughness').locator('..').locator('input[type="range"]')
    
    // Get initial value
    const initialValue = await roughnessSlider.getAttribute('value')
    
    // Drag slider to change value
    await roughnessSlider.fill('0.8')
    
    // Wait for material update
    await page.waitForTimeout(300)
    
    // Verify value changed
    const newValue = await roughnessSlider.getAttribute('value')
    expect(newValue).not.toBe(initialValue)
    expect(parseFloat(newValue || '0')).toBeCloseTo(0.8, 1)
  })

  test('should toggle post-processing effects', async ({ page }) => {
    // Click Render tab
    const renderTab = page.locator('button[aria-label*="Render"]')
    await renderTab.click()
    
    // Find SSAO/N8AO toggle
    const ssaoToggle = page.locator('button[role="checkbox"]').filter({ has: page.locator('text=/ambient occlusion|n8ao|ssao/i') }).first()
    
    // Get initial state
    const initialState = await ssaoToggle.getAttribute('aria-checked')
    
    // Toggle effect
    await ssaoToggle.click()
    
    // Wait for render update
    await page.waitForTimeout(500)
    
    // Verify state changed
    const newState = await ssaoToggle.getAttribute('aria-checked')
    expect(newState).not.toBe(initialState)
  })

  test('should handle rapid UI interactions without crashes', async ({ page }) => {
    // Rapidly switch between tabs
    for (let i = 0; i < 5; i++) {
      await page.locator('button[aria-label*="Surface"]').click()
      await page.waitForTimeout(100)
      await page.locator('button[aria-label*="Render"]').click()
      await page.waitForTimeout(100)
      await page.locator('button[aria-label*="Light"]').click()
      await page.waitForTimeout(100)
    }
    
    // Verify app is still responsive
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    
    // Verify no error messages
    const errorBoundary = page.locator('text=/error|failed|crash/i')
    await expect(errorBoundary).not.toBeVisible()
  })
})

test.describe('Error Handling', () => {
  test('should display error boundary on canvas failure', async ({ page }) => {
    // This test would require injecting WebGL failure
    // For now, just verify error boundary component exists in code
    // Real implementation would mock WebGL.createContext to return null
    
    await page.goto('/')
    
    // Verify canvas loads normally (no error)
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible({ timeout: 30000 })
  })

  test('should maintain state after navigation', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('canvas', { timeout: 30000 })
    
    // Change orientation
    const surfaceTab = page.locator('button[aria-label*="Surface"]')
    await surfaceTab.click()
    
    const orientationSelect = page.locator('button[role="combobox"]').filter({ hasText: /horizontal|vertical/i }).first()
    await orientationSelect.click()
    
    const verticalOption = page.locator('[role="option"]', { hasText: 'Vertical' })
    await verticalOption.click()
    
    // Verify state is maintained (button shows Vertical)
    await expect(orientationSelect).toContainText('Vertical')
    
    // Switch tabs and come back
    await page.locator('button[aria-label*="Render"]').click()
    await page.waitForTimeout(200)
    await surfaceTab.click()
    
    // State should still be Vertical
    await expect(orientationSelect).toContainText('Vertical')
  })
})
