/* editor@1: the Designed Pattern editor core. Native WordPress packages, no bundled editor runtime.
 *
 * Each kind is its own block, `patternpaste/designed-<kind>`, registered on the server with its
 * title, attributes and supports; this file gives the kinds that pin editor@1 their edit and save.
 * A kind pins editor@1 by its template's `window.patternpasteDesignedEditorV1.roles` reference
 * (scripts/__tests__/editor-pin.test.js). This file names no kind
 * (scripts/__tests__/designed-router.test.js): what one kind or feature adds to the editor is an
 * extension in its own editor-extension.js, one push onto window.patternpasteDesignedEditorExtensions.
 * A fix here is --accept on a sample; new editor behaviour is editor@2. */
(function (wp) {
  const h = wp.element.createElement;
  const { useEffect, useRef } = wp.element;
  const { registerBlockType } = wp.blocks;
  const { BlockControls, InnerBlocks, InspectorControls, useBlockProps, useInnerBlocksProps, useBlockEditingMode } = wp.blockEditor;
  const { Button, PanelBody, RangeControl, SelectControl, TextControl, ToggleControl, ToolbarButton, ToolbarGroup } = wp.components;
  const VERSION = 1;
  const PREFIX = 'patternpaste/designed-';
  const editor = (window.patternpasteDesignedEditorV1 ||= {});
  const sections = (window.patternpasteDesignedSections || []).filter((section) => section.editor === VERSION);
  const sectionByKind = new Map(sections.map((section) => [section.kind, section]));
  const kindOf = (name) => (typeof name === 'string' && name.startsWith(PREFIX) ? name.slice(PREFIX.length) : null);
  const treatmentAttributes = (attributes, treatment) => {
    const classes = String(attributes.className || '').split(/\s+/).filter(Boolean);
    const activeStyle = classes.find((name) => /^is-style-[a-z0-9-]+$/.test(name));
    if (treatment === 'designed') return { treatment, ...(activeStyle ? { sectionStyle: activeStyle, className: classes.filter((name) => name !== activeStyle).join(' ') } : {}) };
    return { treatment, ...(attributes.sectionStyle && !activeStyle ? { className: [...classes, attributes.sectionStyle].join(' ') } : {}) };
  };
  window.patternpasteDesignedTreatmentAttributes = treatmentAttributes;
  const rememberSectionStyle = (attributes, previousStyle) => {
    const activeStyle = String(attributes.className || '').split(/\s+/).find((name) => /^is-style-[a-z0-9-]+$/.test(name));
    if (activeStyle && attributes.sectionStyle !== activeStyle) return { sectionStyle: activeStyle };
    if (!activeStyle && previousStyle && attributes.sectionStyle) return { sectionStyle: undefined };
    return null;
  };
  window.patternpasteDesignedRememberSectionStyle = rememberSectionStyle;
  const colourableGroupAttributes = (attributes = {}) => Object.fromEntries(
    Object.entries(attributes).filter(([name]) => !['allowedBlocks', 'layout', 'lock', 'tagName', 'templateLock'].includes(name))
  );
  window.patternpasteDesignedColourableGroupAttributes = colourableGroupAttributes;
  const roleClasses = (className) => String(className || '').split(/\s+/).filter((name) => /^patternpaste-/.test(name));
  const styledBlockAttributes = (current = {}, attributes = {}, protectStructure = true) => {
    const blocked = protectStructure ? new Set(['allowedBlocks', 'lock', 'templateLock']) : new Set();
    const next = Object.fromEntries(Object.entries(attributes).filter(([name]) => !blocked.has(name)));
    if (Object.hasOwn(attributes, 'className')) {
      const requested = String(attributes.className || '').split(/\s+/).filter(Boolean);
      next.className = [...new Set([...roleClasses(current.className), ...requested])].join(' ');
    }
    if (Object.hasOwn(attributes, 'metadata')) {
      for (const capability of ['patternpasteColourable', 'patternpasteFormSlot']) {
        if (current.metadata?.[capability] === true) next.metadata = { ...next.metadata, [capability]: true };
      }
    }
    return next;
  };
  window.patternpasteDesignedStyledBlockAttributes = styledBlockAttributes;
  const blockGapValue = (attributes = {}) => {
    const blockGap = attributes.style?.spacing?.blockGap;
    const resolve = (value) => {
      if (typeof value !== 'string' || !value) return null;
      const preset = value.match(/^var:preset\|spacing\|([a-zA-Z0-9_-]+)$/);
      return preset ? `var(--wp--preset--spacing--${preset[1].replace(/_/g, '-').toLowerCase()})` : value;
    };
    if (typeof blockGap === 'string') return resolve(blockGap);
    if (!blockGap || typeof blockGap !== 'object') return null;
    const row = resolve(blockGap.top);
    const column = resolve(blockGap.left);
    return row && column ? `${row} ${column}` : row || column;
  };
  const blockGapProps = (attributes = {}) => {
    const value = blockGapValue(attributes);
    return value ? {
      className: 'has-patternpaste-designed-block-gap',
      style: { '--patternpaste-designed-block-gap': value },
    } : {};
  };
  window.patternpasteDesignedBlockGapValue = blockGapValue;

  /* A content role states its lock: remove true for a required one, remove false for an
   * optional one. Both are needed, because the protected template by itself refuses to remove a
   * heading or a lone paragraph and an explicit lock is what overrides that. Rows past a
   * repeatable area's minimum are optional. Nothing outside here writes a lock: no effect
   * re-applies one, and the native unlock route is not fought. */
  const content = new Set(['core/paragraph', 'core/heading', 'core/image', 'core/details', 'core/table', 'core/button']);
  const resolveAttributes = (name, attributes, role, area, index, protectedStructure = false) => {
    const next = { ...attributes };
    if (area) next.lock = { move: true, remove: index < area.minimum };
    else if (content.has(name)) next.lock = { move: true, remove: role?.kind !== 'optional' };
    else if (protectedStructure) next.lock = { move: true, remove: true };
    if (role?.kind === 'repeatable') next.allowedBlocks = [role.row];
    return next;
  };
  const resolve = (blocks, area, protectedStructure = false, formContent = false) => blocks.map(([name, attributes, children], index) => {
    const { patternpasteRole: role, ...rest } = attributes || {};
    const next = formContent ? rest : resolveAttributes(name, rest, role, area, index, protectedStructure);
    const protectChildren = protectedStructure || rest.metadata?.patternpasteColourable === true;
    const preserveFormContent = formContent || rest.metadata?.patternpasteFormSlot === true;
    return children ? [name, next, resolve(children, role?.kind === 'repeatable' ? role : null, protectChildren, preserveFormContent)] : [name, next];
  });
  /* A kind's template (kinds/<kind>/editor.js) with its role marks turned into locks. The
   * plugin ships no template: a buyer inserts a kind's serialized pattern. The seed and the
   * checks load the templates through the harness (prototypes/designed-sections/wpv-templates.php),
   * which resolves them here, so the locks a pattern carries are this version's. */
  editor.resolveTemplate = (blocks) => resolve(blocks, null);

  const appendCompositeRow = (actions, area) => {
    const source = area?.innerBlocks?.[0];
    if (!source) return null;
    const attributes = resolveAttributes(source.name, source.attributes, null, { minimum: 0 }, 0);
    const clone = wp.blocks.cloneBlock(source, attributes);
    // Each new contact chooses its own form. Cloning an existing form ID can
    // duplicate plugin element IDs and submission state on the same page.
    const clearClonedForms = (block) => {
      if (block.attributes?.metadata?.patternpasteFormSlot === true) block.innerBlocks = [];
      else (block.innerBlocks || []).forEach(clearClonedForms);
    };
    clearClonedForms(clone);
    actions.replaceInnerBlocks(area.clientId, [...area.innerBlocks, clone], true);
    actions.selectBlock(clone.clientId);
    return clone;
  };
  window.patternpasteDesignedAppendCompositeRow = appendCompositeRow;

  const reorderCompositeRow = (actions, area, row, direction) => {
    const index = area?.innerBlocks?.findIndex(({ clientId }) => clientId === row?.clientId) ?? -1;
    const destination = index + direction;
    if (index < 0 || destination < 0 || destination >= area.innerBlocks.length) return false;
    const rows = [...area.innerBlocks];
    rows.splice(index, 1);
    rows.splice(destination, 0, row);
    actions.replaceInnerBlocks(area.clientId, rows, true);
    actions.selectBlock(row.clientId);
    return true;
  };
  window.patternpasteDesignedReorderCompositeRow = reorderCompositeRow;

  const removeRestrictions = (actions, blocks) => {
    const walk = (items) => items.forEach((block) => {
      const attributes = {};
      if (Object.hasOwn(block.attributes || {}, 'allowedBlocks')) attributes.allowedBlocks = undefined;
      if (Object.hasOwn(block.attributes || {}, 'lock')) attributes.lock = undefined;
      if (Object.hasOwn(block.attributes || {}, 'templateLock')) attributes.templateLock = undefined;
      if (Object.keys(attributes).length) actions.updateBlockAttributes(block.clientId, attributes);
      if (block.attributes?.metadata?.patternpasteFormSlot !== true) walk(block.innerBlocks || []);
    });
    walk(blocks || []);
  };
  window.patternpasteDesignedRemoveRestrictions = removeRestrictions;

  // Nested collections name their own items, such as report years and metrics.
  // Existing sections keep the manifest labels when no local names are saved.
  const itemLabels = (section = {}, attributes = {}) => {
    const local = attributes.metadata || {};
    const singular = local.patternpasteItemLabel || section.itemLabel || 'item';
    const plural = local.patternpasteItemsLabel || (local.patternpasteItemLabel ? singular + 's' : section.itemsLabel || singular + 's');
    return { singular, plural };
  };
  const titleCase = (text) => text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  // Native Details movers respect the shipped row's move lock. Only opted-in
  // kinds use the same explicit item actions as composite Group rows.
  const managedRow = (name, section = {}) => name === 'core/group' || (name === 'core/details' && section.itemControls === true);
  // The native inserter adds Details without a lock. Their shared remove action
  // remains available; the required original row still has remove:true.
  const removableManagedRow = (row, section = {}) => row?.attributes?.lock?.remove === false
    || (row?.name === 'core/details' && section.itemControls === true && row.attributes?.lock?.remove !== true);

  /* Extensions. A file's whole top level is one statement:
   *   (window.patternpasteDesignedEditorExtensions ||= []).push(['<target>', (api) => ({ ... })]);
   * The target is '<kind>' or '<feature>@<N>'. Each factory runs once, lazily, inside
   * try/catch; one that throws counts as absent. An extension may define:
   *   initialAttributes(section): attributes a new section starts with;
   *   useEdit({ attributes, setAttributes, clientId, section, sectionRef }): a hook returning
   *     { wrapperProps, inspector, before, after }: props merged into the section element,
   *     controls after the shared ones in the Designed panel, and elements rendered before
   *     and after the section element.
   * A kind runs the extensions of its closure modules in graph order, then its own. */
  const api = {
    wp, h,
    components: { Button, PanelBody, RangeControl, SelectControl, TextControl, ToggleControl, ToolbarButton, ToolbarGroup },
    blockGapValue, itemLabels,
  };
  const extensionCache = new Map();
  const extensionFor = (target) => {
    if (extensionCache.has(target)) return extensionCache.get(target);
    const entry = (window.patternpasteDesignedEditorExtensions || []).find((item) => Array.isArray(item) && item[0] === target);
    if (!entry) return null;
    let extension = null;
    try {
      extension = entry[1](api) || null;
    } catch (error) {
      console.error(`patternpaste: the editor extension ${target} failed`, error);
    }
    extensionCache.set(target, extension);
    return extension;
  };
  const extensionsOf = (section) => [...(section?.modules || []), section?.kind].map(extensionFor).filter(Boolean);
  editor.extend = (target, factory) => { (window.patternpasteDesignedEditorExtensions ||= []).push([target, factory]); };
  /* What a new section of a kind starts with: every choice explicit, so the serializer
   * never has to guess. The pattern files and the seed read this. */
  editor.initialAttributes = (kind) => {
    const section = sectionByKind.get(kind);
    if (!section) return null;
    return Object.assign({ treatment: 'designed', motion: true }, ...extensionsOf(section).map((extension) => extension.initialAttributes?.(section) || {}), { unlocked: false, align: 'full' });
  };

  /* The nearest Designed Pattern around a block, and whether it is a kind on this editor.
   * A block inside another version's section is that version's to edit. */
  const nearestSection = (store, clientId) => {
    const ancestors = store.getBlockParents(clientId, true).map((id) => store.getBlock(id));
    const nearest = ancestors.find((block) => kindOf(block?.name));
    return { ancestors, section: nearest && sectionByKind.has(kindOf(nearest.name)) ? nearest : null, foreign: Boolean(nearest) && !sectionByKind.has(kindOf(nearest.name)) };
  };

  /* A repeatable area is the one place inside a protected section where a row may be
   * added. WordPress refuses insertion into a disabled container, so the area itself
   * edits at default. Core still refuses to insert a Group row there, so every composite
   * repeatable, plus opted-in Details repeatables, gets explicit add, remove and reorder
   * actions which operate on its resolved
   * native row shape. The cloned row is removable; its nested required and optional locks
   * are preserved. Inner core blocks edit at default so their native design tools remain
   * available, while their saved locks and the ancestor template lock protect structure. */
  wp.hooks.addFilter('editor.BlockEdit', 'patternpaste/designed-areas-v1', wp.compose.createHigherOrderComponent((BlockEdit) => (props) => {
    const area = props.name === 'core/group' && Array.isArray(props.attributes?.allowedBlocks) && /(^|\s)patternpaste-/.test(props.attributes?.className || '');
    const colourable = props.name === 'core/group' && props.attributes?.metadata?.patternpasteColourable === true;
    const state = wp.data.useSelect((select) => {
      if (!props.clientId) return { block: null, parent: null, section: null, parentIndex: -1 };
      const store = select('core/block-editor');
      const { ancestors, section, foreign } = nearestSection(store, props.clientId);
      const parent = ancestors.find((block) => block?.innerBlocks?.some((child) => child.clientId === props.clientId));
      return {
        block: store.getBlock(props.clientId),
        parent,
        parentIndex: parent?.innerBlocks?.findIndex(({ clientId }) => clientId === props.clientId) ?? -1,
        section,
        foreign,
        formContent: ancestors.some((block) => block?.attributes?.metadata?.patternpasteFormSlot === true),
      };
    }, [props.clientId]);
    const actions = wp.data.useDispatch('core/block-editor');
    const unlocked = state.section?.attributes?.unlocked === true;
    const section = sectionByKind.get(kindOf(state.section?.name));
    const formSlot = props.name === 'core/group' && props.attributes?.metadata?.patternpasteFormSlot === true && Array.isArray(section?.formBlocks);
    const formBlocks = formSlot ? section.formBlocks.filter((name) => wp.blocks.getBlockType(name)) : [];
    const compositeArea = !state.formContent && !unlocked && area && managedRow(props.attributes.allowedBlocks[0], section);
    const compositeRow = !state.formContent && !unlocked && props.name === state.parent?.attributes?.allowedBlocks?.[0] && managedRow(props.name, section);
    const lastRow = compositeArea ? state.block?.innerBlocks?.at(-1) : null;
    const canRemoveRow = removableManagedRow(lastRow, section);
    const labels = itemLabels(section, area ? props.attributes : state.parent?.attributes);
    const coreContent = Boolean(state.section && /^core\//.test(props.name));
    useBlockEditingMode(!state.foreign && !state.formContent && state.section && (unlocked || formSlot || area || colourable || coreContent) ? 'default' : undefined);
    // Form plugins own their complete subtree, including nested core blocks.
    // Pass their original props through and do not override editing modes or locks.
    if (state.foreign || state.formContent) return h(BlockEdit, props);
    const protectStructure = Boolean(state.section && !unlocked);
    const preserveRoles = roleClasses(props.attributes?.className).length > 0;
    // A repeatable area is the one deliberate insertion point in protected mode.
    // Its managed rows and colourable Groups keep a nested `all` lock so opening the
    // area or loading legacy `contentOnly` markup does not expose nested structure.
    // These editor-only overrides leave saved move/remove locks authoritative and
    // disappear completely after owner unlock.
    const editorTemplateLock = formSlot || protectStructure && area ? false : protectStructure && (compositeRow || colourable) ? 'all' : undefined;
    const editableAttributes = editorTemplateLock !== undefined ? { ...props.attributes, templateLock: editorTemplateLock, ...(formSlot && !unlocked ? { allowedBlocks: formBlocks } : {}) } : props.attributes;
    const editProps = colourable && protectStructure ? {
      ...props,
      attributes: editableAttributes,
      setAttributes: (attributes) => props.setAttributes(styledBlockAttributes(props.attributes, colourableGroupAttributes(attributes), true)),
    } : protectStructure || preserveRoles ? {
      ...props,
      attributes: editableAttributes,
      setAttributes: (attributes) => props.setAttributes(styledBlockAttributes(props.attributes, attributes, protectStructure)),
    } : props;
    return h(wp.element.Fragment, null,
      h(BlockEdit, editProps),
      formSlot && h('div', { className: 'patternpaste-designed-form-guidance' },
        state.block?.innerBlocks?.length ? h(wp.element.Fragment, null,
          h('p', null, 'Remove this form from the section to use the email draft. Your saved form is kept.'),
          h(Button, { variant: 'secondary', onClick: () => actions.replaceInnerBlocks(props.clientId, [], true) }, 'Use email draft')
        ) : h(wp.element.Fragment, null,
          h('p', null, 'Add a form block or shortcode. Leave empty to use the email draft. Choose a separate form for each enquiry type.'),
          ...formBlocks.map((name) => h(Button, { key: name, variant: 'secondary', onClick: () => {
            const block = wp.blocks.createBlock(name);
            actions.insertBlock(block, 0, props.clientId);
            actions.selectBlock(block.clientId);
          } }, `Add ${wp.blocks.getBlockType(name).title}`))
        )
      ),
      compositeArea && h(BlockControls, null, h(ToolbarGroup, null,
        h(ToolbarButton, { disabled: true, label: `Current ${labels.plural}` }, `${state.block?.innerBlocks?.length || 0} ${labels.plural}`),
        h(ToolbarButton, { icon: 'insert', label: `Add ${labels.singular}`, onClick: () => appendCompositeRow(actions, state.block), disabled: !state.block?.innerBlocks?.length }, `Add ${labels.singular}`),
        h(ToolbarButton, { icon: 'trash', label: `Remove last ${labels.singular}`, disabled: !canRemoveRow, onClick: () => canRemoveRow && actions.removeBlock(lastRow.clientId) }, `Remove last ${labels.singular}`)
      )),
      compositeRow && h(BlockControls, null, h(ToolbarGroup, null,
        h(ToolbarButton, { icon: 'arrow-up-alt2', label: `Move ${labels.singular} up`, disabled: state.parentIndex <= 0, onClick: () => reorderCompositeRow(actions, state.parent, state.block, -1) }),
        h(ToolbarButton, { icon: 'arrow-down-alt2', label: `Move ${labels.singular} down`, disabled: state.parentIndex < 0 || state.parentIndex >= state.parent.innerBlocks.length - 1, onClick: () => reorderCompositeRow(actions, state.parent, state.block, 1) }),
        h(ToolbarButton, { icon: 'trash', label: `Remove ${labels.singular}`, disabled: !removableManagedRow(state.block, section), onClick: () => removableManagedRow(state.block, section) && actions.removeBlock(props.clientId) })
      ))
    );
  }, 'patternpasteDesignedAreasV1'));

  /* Core serializes a Group's native blockGap in its comment and emits generated
   * layout CSS. Designed layouts often keep the Group's native default layout but
   * use CSS grid or flex, so expose the same value as an inherited editor variable.
   * PHP mirrors this on rendered markup without changing the saved native block.
   * A block's name does not change while it is mounted, so the hook below always runs
   * for a Group and never for anything else. */
  wp.hooks.addFilter('editor.BlockListBlock', 'patternpaste/designed-block-gap-v1', wp.compose.createHigherOrderComponent((BlockListBlock) => (props) => {
    if (props.name !== 'core/group') return h(BlockListBlock, props);
    const foreign = wp.data.useSelect((select) => Boolean(props.clientId) && nearestSection(select('core/block-editor'), props.clientId).foreign, [props.clientId]);
    if (foreign || !/(^|\s)patternpaste-/.test(props.attributes?.className || '')) return h(BlockListBlock, props);
    const gap = blockGapProps(props.attributes);
    if (!gap.style) return h(BlockListBlock, props);
    const wrapperProps = props.wrapperProps || {};
    return h(BlockListBlock, {
      ...props,
      wrapperProps: {
        ...wrapperProps,
        className: [wrapperProps.className, gap.className].filter(Boolean).join(' '),
        style: { ...(wrapperProps.style || {}), ...gap.style },
      },
    });
  }, 'patternpasteDesignedBlockGapV1'));

  const editFor = (kind) => function DesignedEdit({ attributes, clientId, setAttributes }) {
    // Keep the section wrapper's own native inspector available while its InnerBlocks
    // remain protected by the template lock below.
    useBlockEditingMode('default');
    const section = sectionByKind.get(kind);
    const classes = String(attributes.className || '').split(/\s+/).filter(Boolean);
    const activeStyle = classes.find((name) => /^is-style-[a-z0-9-]+$/.test(name));
    const lastActiveStyle = useRef(activeStyle);
    useEffect(() => {
      if (attributes.treatment === 'inherit') {
        const next = rememberSectionStyle(attributes, lastActiveStyle.current);
        if (next) setAttributes(next);
      }
      lastActiveStyle.current = activeStyle;
    }, [attributes.treatment, attributes.className, attributes.sectionStyle]);
    const repeatableAreas = wp.data.useSelect((select) => {
      if (attributes.unlocked) return [];
      const store = select('core/block-editor');
      const walk = (blocks) => blocks.flatMap((block) => [block, ...(block.attributes?.metadata?.patternpasteFormSlot ? [] : walk(block.innerBlocks || []))]);
      return walk(store.getBlocks(clientId)).filter((block) => block.name === 'core/group' && managedRow(block.attributes.allowedBlocks?.[0], section));
    }, [clientId, attributes.unlocked]);
    const actions = wp.data.useDispatch('core/block-editor');
    const gap = blockGapProps(attributes);
    const sectionRef = useRef(null);
    // The extension list of a kind is fixed, so these hooks run in the same order on every render.
    const parts = extensionsOf(section).map((extension) => extension.useEdit?.({ attributes, setAttributes, clientId, section, sectionRef }) || {});
    const extensionProps = Object.assign({}, ...parts.map(({ wrapperProps = {} }) => wrapperProps));
    const props = useBlockProps({
      ref: sectionRef,
      className: ['wp-block-group patternpaste-designed' + (section ? ' patternpaste-designed-' + kind : ''), ...parts.map(({ wrapperProps }) => wrapperProps?.className || ''), gap.className].filter(Boolean).join(' '),
      ...(gap.style ? { style: gap.style } : {}),
      'data-treatment': attributes.treatment ?? 'designed',
      ...Object.fromEntries(Object.entries(extensionProps).filter(([name]) => name !== 'className' && name !== 'hidden')),
      hidden: Boolean(extensionProps.hidden),
    });
    // No template prop: WordPress re-synchronises a template on every mount under
    // a protected InnerBlocks area, which would put back every deleted optional role. The
    // kind's pattern supplies the inner blocks once, at insertion, and the section keeps them.
    const inner = useInnerBlocksProps({ className: 'patternpaste-designed-layout' }, { templateLock: section && !attributes.unlocked ? 'all' : false, renderAppender: attributes.unlocked ? undefined : false });
    const unlock = () => {
      removeRestrictions(actions, wp.data.select('core/block-editor').getBlocks(clientId));
      setAttributes({ unlocked: true });
    };
    return h(wp.element.Fragment, null,
      h(InspectorControls, null, h(PanelBody, { title: 'Section treatment' },
        h('p', null, attributes.unlocked ? 'Layout unlocked. Blocks can be inserted, moved and removed with normal WordPress controls.' : 'Structure protected. Edit content and styles directly, use the item controls for repeated content, or unlock the layout for unrestricted structural changes.'),
        h(SelectControl, { label: 'Appearance', value: attributes.treatment ?? 'designed', options: [{ label: 'Designed', value: 'designed' }, { label: 'Use my theme', value: 'inherit' }], onChange: (treatment) => setAttributes(treatmentAttributes(attributes, treatment)) }),
        h(ToggleControl, { label: 'Animate changes', checked: attributes.motion ?? true, onChange: (motion) => setAttributes({ motion }), help: 'Controls still work with animation disabled. The editor shows all content for editing.' }),
        ...parts.map(({ inspector }) => inspector || null),
        !attributes.unlocked && h(Button, { variant: 'secondary', isDestructive: true, onClick: unlock }, 'Unlock layout')
      )), ...repeatableAreas.map((area) => {
        const labels = itemLabels(section, area.attributes);
        const last = area.innerBlocks.at(-1);
        const canRemove = removableManagedRow(last, section);
        const countLabel = area.innerBlocks.length === 1 ? labels.singular : labels.plural;
        return h('div', {
          key: area.clientId,
          'aria-label': area.attributes.metadata?.patternpasteItemLabel && area.attributes.metadata?.name || (section?.section === 'team' ? 'Team members' : titleCase(labels.plural)),
          role: 'group',
          style: { alignItems: 'center', background: '#fff', border: '1px solid #ddd', color: '#1e1e1e', display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-end', padding: '8px 12px' },
        },
        (section?.itemControls === true || area.attributes.metadata?.patternpasteItemLabel) && repeatableAreas.length > 1 && area.attributes.metadata?.name && h('span', null, area.attributes.metadata.name),
        h('strong', null, `${area.innerBlocks.length} ${countLabel}`),
        h(Button, { variant: 'secondary', onClick: () => appendCompositeRow(actions, area), disabled: !area.innerBlocks.length }, `Add ${labels.singular}`),
        h(Button, { variant: 'secondary', isDestructive: true, disabled: !canRemove, onClick: () => canRemove && actions.removeBlock(last.clientId) }, `Remove last ${labels.singular}`));
      }), ...parts.map(({ before }) => before || null), h('div', props, h('div', inner)), ...parts.map(({ after }) => after || null));
  };

  for (const { kind } of sections) {
    registerBlockType(PREFIX + kind, { edit: editFor(kind), save: () => h(InnerBlocks.Content) });
  }
})(window.wp);
