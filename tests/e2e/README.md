# E2E Tests - Critical User Flows

End-to-end tests for Credit Card Studio using Playwright.

## What We Test

### Critical User Flows
1. **App Initialization** - WebGL canvas loads, UI renders
2. **Material Preset Selection** - Apply glossy, matte, metal, carbon presets
3. **Card Orientation** - Switch between horizontal/vertical
4. **Environment Presets** - Change HDRI lighting
5. **EMV Chip Toggle** - Show/hide chip
6. **Material Property Sliders** - Adjust roughness, metalness, clearcoat
7. **Post-Processing Effects** - Toggle N8AO, Bloom
8. **Rapid Interactions** - Stress test UI with fast tab switching

### Error Scenarios
- Error boundary display on WebGL failure
- State persistence after navigation
- No crashes during rapid interactions

## Running Tests

```bash
# Run all E2E tests (headless)
npm run test:e2e

# Run with UI mode (interactive)
npm run test:e2e:ui

# Run headed (watch browser)
npm run test:e2e:headed

# Debug mode (step through)
npm run test:e2e:debug
```

## Prerequisites

- Dev server must be running on `http://localhost:5173`
- Playwright will auto-start dev server if not running
- WebGL support required (test fails in headless mode without GPU)

## CI/CD Integration

Tests run automatically on CI with:
- Chromium browser only
- Retries: 2 attempts
- Screenshots on failure
- HTML report generated

## Writing New Tests

1. Group related tests in `describe()` blocks
2. Use `beforeEach()` to navigate and wait for canvas
3. Use semantic locators (`role`, `label`, `text`)
4. Add `waitForTimeout()` for WebGL/material updates
5. Verify state changes with assertions

### Example

```typescript
test('should change card color', async ({ page }) => {
  // Navigate to Surface panel
  await page.locator('button[aria-label*="Surface"]').click()
  
  // Open color picker
  const colorPicker = page.locator('button', { hasText: 'Pick Color' })
  await colorPicker.click()
  
  // Enter hex value
  const hexInput = page.locator('input[placeholder="#ffffff"]')
  await hexInput.fill('#ff0000')
  
  // Wait for material update
  await page.waitForTimeout(300)
  
  // Verify value updated
  expect(await hexInput.getAttribute('value')).toBe('#ff0000')
})
```

## Known Limitations

- Cannot test texture upload (file picker requires OS dialog)
- Cannot verify exact WebGL rendering output (would need screenshot comparison)
- Tests focus on UI interactions and state management
- Visual regression testing requires separate tooling (Percy, Chromatic)

## Debugging Tips

1. **Test fails with "canvas not found"**
   - Increase `waitForSelector` timeout
   - Check WebGL support in browser
   - Verify dev server is running

2. **Test fails with "element not visible"**
   - Add `scrollIntoViewIfNeeded()`
   - Wait for panel transitions
   - Check z-index/modal overlays

3. **Test flakes on CI**
   - Add explicit waits after interactions
   - Increase WebGL initialization timeout
   - Use `retries: 2` in config

## Future Enhancements

- [ ] Visual regression tests (screenshot comparison)
- [ ] Performance benchmarks (FPS, frame time)
- [ ] Network request mocking (HDRI, textures)
- [ ] Mobile viewport testing
- [ ] Cross-browser testing (Firefox, Safari)
- [ ] Accessibility audits (axe-core integration)
