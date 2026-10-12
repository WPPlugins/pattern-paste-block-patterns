/* motion-control@1: the pause and play control decorative motion carries (marquee,
 * infinite wall). Moved whole from the runtime's view.js, unedited.
 * create() defines functions and nothing else: no listener, no DOM, no
 * registration. A behaviour change is motion-control@2, pinned by the kinds that want it. */
export default {
  name: 'motion-control', version: 1, provides: ['motionControl'], requires: [],
  create() {
    function motionControl(className) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `patternpaste-motion-control ${className}`;
      // Accessible names stay in attributes so only the pause/play icon paints.
      const update = paused => {
        const label = paused ? 'Resume motion' : 'Pause motion';
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-pressed', String(paused));
        button.title = label;
      };
      update(false);
      return { button, update };
    }

    return { motionControl };
  },
};
