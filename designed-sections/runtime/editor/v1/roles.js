/*
 * editor@1 role marks for section templates. A template entry is [name, attributes, children];
 * these wrappers add a `patternpasteRole` key that editor.js reads and deletes, so a
 * role never becomes a block attribute. Unmarked content is required; optional content
 * is removable; a repeatable area names the one block its rows may be and how many of
 * them are fixed. editor.js turns each of those into a `lock`. Nothing else writes one.
 */
(function () {
  const mark = (block, role) => { block[1] = { ...block[1], patternpasteRole: role }; return block; };
  /* A template names its editor version by reading these marks:
   * `const { optional } = window.patternpasteDesignedEditorV1.roles;` is the
   * kind's editor pin (scripts/__tests__/editor-pin.test.js). editor.js adds
   * `extend` to the same object. */
  const editor = (window.patternpasteDesignedEditorV1 ||= {});
  editor.roles = {
    optional: (block) => mark(block, { kind: 'optional' }),
    repeatable: (block, row, minimum = 1) => mark(block, { kind: 'repeatable', row, minimum }),
    // A form slot protects its place in the composition, while its contents
    // keep the form plugin's own editor and structural rules.
    formSlot: (block) => {
      block[1] = {
        ...block[1],
        lock: { move: true, remove: true },
        metadata: { ...block[1]?.metadata, patternpasteFormSlot: true },
        templateLock: false,
      };
      return block;
    },
    /* A colourable Group remains structural, but uses default editing inside a
     * protected section so core's paired background and text controls stay available.
     * Block metadata survives native serialization without changing a frozen
     * layout role class or inventing a colour storage format. */
    colourable: (block) => {
      block[1] = {
        ...block[1],
        lock: { move: true, remove: true },
        metadata: { ...block[1]?.metadata, patternpasteColourable: true },
        templateLock: 'all',
      };
      return block;
    },
  };
})();
