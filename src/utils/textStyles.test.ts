import { describe, it, expect } from 'vitest'
import {
  normalizeTextStyle,
  presetTextStyle,
  isPresetUnchanged,
  getPartStyle,
  getLineSpacing,
  cssTextStyle,
  normalizeColor,
  cleanPart,
} from './textStyles'
import { PRESETS } from './textStyles'

describe('textStyles', () => {
  describe('normalizeColor', () => {
    it('normalizes 3-digit hex to 6-digit', () => {
      expect(normalizeColor('#abc')).toBe('#aabbcc')
      expect(normalizeColor('#FFF')).toBe('#ffffff')
    })

    it('keeps 6-digit hex as is', () => {
      expect(normalizeColor('#1f3a5f')).toBe('#1f3a5f')
      expect(normalizeColor('#FF0000')).toBe('#ff0000')
    })

    it('strips alpha from 8-digit hex', () => {
      expect(normalizeColor('#ff0000ff')).toBe('#ff0000')
      expect(normalizeColor('#00ff0080')).toBe('#00ff00')
    })

    it('returns null for invalid colors', () => {
      expect(normalizeColor('red')).toBeNull()
      expect(normalizeColor('')).toBeNull()
      expect(normalizeColor(null)).toBeNull()
    })
  })

  describe('cleanPart', () => {
    it('validates and clamps font size', () => {
      const fallback = { font: 'Arial', size: 12, bold: false, italic: false, underline: false, color: '#000000', align: 'left' }
      expect(cleanPart({ size: 50 }, fallback).size).toBe(32)
      expect(cleanPart({ size: 5 }, fallback).size).toBe(8)
      expect(cleanPart({ size: 12.5 }, fallback).size).toBe(12.5)
    })

    it('validates color format', () => {
      const fallback = { font: 'Arial', size: 12, bold: false, italic: false, underline: false, color: '#000000', align: 'left' }
      expect(cleanPart({ color: '#abc' }, fallback).color).toBe('#aabbcc')
      expect(cleanPart({ color: '#1f3a5f' }, fallback).color).toBe('#1f3a5f')
      expect(cleanPart({ color: 'red' }, fallback).color).toBe('#000000')
    })

    it('validates align', () => {
      const fallback = { font: 'Arial', size: 12, bold: false, italic: false, underline: false, color: '#000000', align: 'left' }
      expect(cleanPart({ align: 'center' }, fallback).align).toBe('center')
      expect(cleanPart({ align: 'invalid' }, fallback).align).toBe('left')
    })
  })

  describe('normalizeTextStyle', () => {
    it('returns preset when saved is null', () => {
      const result = normalizeTextStyle(null)
      expect(result.preset).toBe('classic')
      expect(result.parts.title.font).toBe('Times New Roman')
    })

    it('merges saved with preset', () => {
      const result = normalizeTextStyle({
        preset: 'modern',
        lineSpacing: 1.5,
        parts: {
          title: { size: 24 },
        },
      })
      expect(result.preset).toBe('modern')
      expect(result.lineSpacing).toBe(1.5)
      expect(result.parts.title.size).toBe(24)
      // Other title properties from preset
      expect(result.parts.title.font).toBe('Calibri')
    })

    it('falls back to default preset for invalid preset', () => {
      const result = normalizeTextStyle({ preset: 'invalid' })
      expect(result.preset).toBe('classic')
    })
  })

  describe('presetTextStyle', () => {
    it('returns complete style for valid preset', () => {
      const style = presetTextStyle('modern')
      expect(style.preset).toBe('modern')
      expect(style.lineSpacing).toBe(1.15)
      expect(style.parts.title.font).toBe('Calibri')
    })

    it('falls back to classic for invalid preset', () => {
      const style = presetTextStyle('invalid')
      expect(style.preset).toBe('classic')
    })
  })

  describe('isPresetUnchanged', () => {
    it('returns true for exact preset match', () => {
      const style = presetTextStyle('classic')
      expect(isPresetUnchanged(style)).toBe(true)
    })

    it('returns false when lineSpacing differs', () => {
      const style = { ...presetTextStyle('classic'), lineSpacing: 1.5 }
      expect(isPresetUnchanged(style)).toBe(false)
    })

    it('returns false when part differs', () => {
      const style = {
        ...presetTextStyle('classic'),
        parts: { ...presetTextStyle('classic').parts, title: { ...presetTextStyle('classic').parts.title, size: 20 } },
      }
      expect(isPresetUnchanged(style)).toBe(false)
    })
  })

  describe('getPartStyle', () => {
    it('returns part style from options', () => {
      const options = { textStyle: presetTextStyle('classic') }
      const style = getPartStyle(options, 'title')
      expect(style.font).toBe('Times New Roman')
      expect(style.size).toBe(17)
    })
  })

  describe('getLineSpacing', () => {
    it('returns line spacing from options', () => {
      const options = { textStyle: { ...presetTextStyle('modern'), lineSpacing: 1.5 } }
      expect(getLineSpacing(options)).toBe(1.5)
    })
  })

  describe('cssTextStyle', () => {
    it('returns CSS properties for a style', () => {
      const style = { font: 'Arial', size: 14, bold: true, italic: false, underline: false, color: '#ff0000', align: 'center' }
      const css = cssTextStyle(style)
      expect(css.fontFamily).toContain('Arial')
      expect(css.fontSize).toBe('14pt')
      expect(css.fontWeight).toBe(700)
      expect(css.color).toBe('#ff0000')
      expect(css.textAlign).toBe('center')
    })

    it('handles extra bold', () => {
      const style = { font: 'Arial', size: 14, bold: false, italic: false, underline: false, color: '#000000', align: 'left' }
      const css = cssTextStyle(style, { bold: true })
      expect(css.fontWeight).toBe(700)
    })
  })

  describe('PRESETS', () => {
    it('has all required presets', () => {
      expect(PRESETS.classic).toBeDefined()
      expect(PRESETS.modern).toBeDefined()
      expect(PRESETS.compact).toBeDefined()
    })

    it('each preset has all required parts', () => {
      Object.values(PRESETS).forEach(preset => {
        expect(preset.parts.title).toBeDefined()
        expect(preset.parts.details).toBeDefined()
        expect(preset.parts.labels).toBeDefined()
        expect(preset.parts.question).toBeDefined()
        expect(preset.parts.sampleLabel).toBeDefined()
        expect(preset.parts.sample).toBeDefined()
        expect(preset.parts.headerFooter).toBeDefined()
      })
    })
  })
})