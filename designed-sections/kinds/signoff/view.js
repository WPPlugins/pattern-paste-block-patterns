import { register } from '@patternpaste/designed-core-v1';
import marqueeV1 from '@patternpaste/designed-marquee-v1';
register('signoff', [marqueeV1], (root, ctx) => ctx.marquee({
  tracks: [...root.querySelectorAll('.patternpaste-signoff-track')],
  alternate: true,
  speed: 28,
}));
