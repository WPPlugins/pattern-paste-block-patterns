/* marquee@1 in the editor: the speed, pointer mode, pause button and cursor controls, and the values a new section starts with (its manifest entry may choose drag, or hide the cursor or pause controls). The frontend reads them through runtime/marquee/v1/render.php. */
(window.patternpasteDesignedEditorExtensions ||= []).push(['marquee@1', ({ h, wp, components: { RangeControl, SelectControl, ToggleControl } }) => ({
  initialAttributes: ({ marqueeInteraction, marqueeCursor = true, marqueeControls = true }) => ({ marqueeSpeed: 1, marqueeCursor, marqueeControls, marqueeInteraction: marqueeInteraction === 'drag' ? 'drag' : 'hover' }),
  useEdit: ({ attributes, setAttributes }) => ({
    inspector: h(wp.element.Fragment, null,
      h(RangeControl, { label: 'Marquee speed', value: attributes.marqueeSpeed ?? 1, min: 0.25, max: 2, step: 0.25, allowReset: true, resetFallbackValue: 1, onChange: (value) => setAttributes({ marqueeSpeed: value ?? 1 }), help: 'A multiplier of the designed speed. 1 is the original speed; 0.5 is half speed and 2 is double speed. Applies to every row.' }),
      h(SelectControl, { label: 'Pointer interaction', value: attributes.marqueeInteraction === 'drag' ? 'drag' : 'hover', options: [{ label: 'Hover to steer', value: 'hover' }, { label: 'Drag to explore', value: 'drag' }], onChange: (marqueeInteraction) => setAttributes({ marqueeInteraction }), help: 'Drag moves the ribbon directly in either direction. Hover changes its speed as the pointer moves.' }),
      h(ToggleControl, { label: 'Show pause button', checked: attributes.marqueeControls ?? true, onChange: (marqueeControls) => setAttributes({ marqueeControls }), help: 'A small pause or play button on the moving row. When hidden, it still appears on keyboard focus.' }),
      h(ToggleControl, { label: 'Show cursor controls', checked: attributes.marqueeCursor ?? true, onChange: (marqueeCursor) => setAttributes({ marqueeCursor }), help: 'Show a drag hint or hover controls beside the pointer. Keyboard users can always reach the pause button.' })
    ),
  }),
})]);
