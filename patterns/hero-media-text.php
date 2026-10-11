<?php
/**
 * Title: Hero media and text
 * Slug: patternpaste/hero-media-text
 * Categories: banner, call-to-action, media, patternpaste-core
 * Keywords: hero, media and text, split, photograph, headline, buttons, full width
 * Description: A hero built on Media & Text rather than columns, so the photograph runs off the side of the screen while the words stay on the page's own measure. The picture takes 45% of the full viewport width and bleeds to the left edge; the eyebrow, the headline, the lede and the two buttons sit in a 30rem measure beside it. The media frame includes a replaceable example photograph.
 * Viewport width: 1400
 *
 * Generated from the Pattern Paste catalogue by scripts/build-free-plugin.mjs.
 * The markup is core blocks only; bundled images resolve to this plugin at registration.
 *
 * @package PatternPasteFree
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:group {"align":"full","style":{"spacing":{"padding":{"top":"0","right":"0","bottom":"0","left":"0"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group alignfull" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><!-- wp:media-text {"align":"full","mediaType":"image","mediaWidth":45,"verticalAlignment":"center","style":{"color":{"background":"var(--wp--preset--color--base, var(--wp--preset--color--white))","text":"var(--wp--preset--color--contrast, var(--wp--preset--color--black))"}},"mediaUrl":"<?php echo esc_url( pattern_paste_free_image_url( 'wp-coastal-town.webp' ) ); ?>","mediaAlt":"A coastal town with terracotta rooftops beside a calm blue sea."} -->
<div class="wp-block-media-text alignfull is-stacked-on-mobile is-vertically-aligned-center has-text-color has-background" style="color:var(--wp--preset--color--contrast, var(--wp--preset--color--black));background-color:var(--wp--preset--color--base, var(--wp--preset--color--white));grid-template-columns:45% auto"><figure class="wp-block-media-text__media"><img src="<?php echo esc_url( pattern_paste_free_image_url( 'wp-coastal-town.webp' ) ); ?>" alt="A coastal town with terracotta rooftops beside a calm blue sea."/></figure><div class="wp-block-media-text__content"><!-- wp:group {"style":{"spacing":{"blockGap":"0","padding":{"top":"clamp(3.5rem, 7vw, 5.5rem)","bottom":"clamp(3.5rem, 7vw, 5.5rem)"}}},"layout":{"type":"constrained","contentSize":"30rem","justifyContent":"left"}} -->
<div class="wp-block-group" style="padding-top:clamp(3.5rem, 7vw, 5.5rem);padding-bottom:clamp(3.5rem, 7vw, 5.5rem)"><!-- wp:paragraph {"style":{"color":{"text":"var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"},"spacing":{"margin":{"top":"0","bottom":"1.25rem"}},"typography":{"fontSize":"max(0.875rem, 14px)","fontWeight":"600","letterSpacing":"0.24em","lineHeight":"1.2","textTransform":"uppercase"}}} -->
<p class="has-text-color" style="color:var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));margin-top:0;margin-bottom:1.25rem;font-size:max(0.875rem, 14px);font-weight:600;letter-spacing:0.24em;line-height:1.2;text-transform:uppercase">Interiors and fit-out</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1,"style":{"color":{"text":"var(--wp--preset--color--contrast, var(--wp--preset--color--black))"},"spacing":{"margin":{"top":"0","bottom":"1.5rem"}},"typography":{"fontSize":"var(--wp--preset--font-size--xx-large, clamp(2.25rem, 4.5vw, 4rem))"}}} -->
<h1 class="wp-block-heading has-text-color" style="color:var(--wp--preset--color--contrast, var(--wp--preset--color--black));margin-top:0;margin-bottom:1.5rem;font-size:var(--wp--preset--font-size--xx-large, clamp(2.25rem, 4.5vw, 4rem))">The plan is quiet. The materials do the talking.</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"2rem"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.3vw, 1.1875rem))","fontWeight":"400","letterSpacing":"normal"}}} -->
<p style="margin-top:0;margin-bottom:2rem;font-size:var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.3vw, 1.1875rem));font-weight:400;letter-spacing:normal">We work in brick, lime plaster and oak, and we stay on site until the last shadow gap lines up. Twelve years, forty-one buildings, no showroom.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"style":{"spacing":{"blockGap":"0.75rem","margin":{"top":"0","bottom":"0"}}},"layout":{"type":"flex","flexWrap":"wrap","justifyContent":"left"}} -->
<div class="wp-block-buttons" style="margin-top:0;margin-bottom:0"><!-- wp:button {"style":{"spacing":{"padding":{"top":"1rem","bottom":"1rem","left":"2rem","right":"2rem"}}}} -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" style="padding-top:1rem;padding-right:2rem;padding-bottom:1rem;padding-left:2rem">See the work</a></div>
<!-- /wp:button -->

<!-- wp:button {"style":{"color":{"background":"transparent","text":"var(--wp--preset--color--role-link, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"},"border":{"width":"1px","color":"currentColor"},"spacing":{"padding":{"top":"1rem","bottom":"1rem","left":"1.75rem","right":"1.75rem"}}}} -->
<div class="wp-block-button"><a class="wp-block-button__link has-text-color has-background has-border-color wp-element-button" style="border-color:currentColor;border-width:1px;color:var(--wp--preset--color--role-link, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));background-color:transparent;padding-top:1rem;padding-right:1.75rem;padding-bottom:1rem;padding-left:1.75rem">Start a project</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group --></div></div>
<!-- /wp:media-text --></div>
<!-- /wp:group -->
