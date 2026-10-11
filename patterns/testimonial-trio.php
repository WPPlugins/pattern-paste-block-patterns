<?php
/**
 * Title: Testimonial trio
 * Slug: patternpaste/testimonial-trio
 * Categories: testimonials, patternpaste-core
 * Keywords: testimonial, quotes, reviews, social proof, cards, three
 * Description: Three testimonials across, each a 1px currentColor card holding one quote and an attribution locked to a hairline at its foot, the speaker's portrait beside the name. The quotes are deliberately unequal lengths and the cards are bottom-aligned, so the tops of the boxes step and the feet and their rules run level.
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
<!-- wp:group {"align":"full","style":{"color":{"background":"var(--wp--preset--color--base, var(--wp--preset--color--white))","text":"var(--wp--preset--color--contrast, var(--wp--preset--color--black))"},"spacing":{"padding":{"top":"var:preset|spacing|80","bottom":"var:preset|spacing|80","left":"var:preset|spacing|50","right":"var:preset|spacing|50"}},"elements":{"heading":{"color":{"text":"currentColor"}},"link":{"color":{"text":"currentColor"}}}},"layout":{"type":"constrained","contentSize":"1240px"}} -->
<div class="wp-block-group alignfull has-text-color has-background has-link-color" style="color:var(--wp--preset--color--contrast, var(--wp--preset--color--black));background-color:var(--wp--preset--color--base, var(--wp--preset--color--white));padding-top:var(--wp--preset--spacing--80);padding-right:var(--wp--preset--spacing--50);padding-bottom:var(--wp--preset--spacing--80);padding-left:var(--wp--preset--spacing--50)"><!-- wp:heading {"style":{"color":{"text":"var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"},"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"clamp(0.875rem, 1vw, 0.9375rem)"}}} -->
<h2 class="wp-block-heading has-text-color" style="color:var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));margin-top:0;margin-bottom:0;font-size:clamp(0.875rem, 1vw, 0.9375rem)">In their words</h2>
<!-- /wp:heading -->

<!-- wp:columns {"verticalAlignment":"bottom","style":{"spacing":{"margin":{"top":"var:preset|spacing|60"},"blockGap":{"top":"var:preset|spacing|40","left":"1.5rem"}}}} -->
<div class="wp-block-columns are-vertically-aligned-bottom" style="margin-top:var(--wp--preset--spacing--60)"><!-- wp:column {"verticalAlignment":"bottom"} -->
<div class="wp-block-column is-vertically-aligned-bottom"><!-- wp:group {"style":{"border":{"width":"1px","color":"currentColor"},"spacing":{"padding":{"top":"clamp(1.75rem, 2.4vw, 2.5rem)","bottom":"clamp(1.75rem, 2.4vw, 2.5rem)","left":"clamp(1.375rem, 2vw, 2rem)","right":"clamp(1.375rem, 2vw, 2rem)"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group has-border-color" style="border-color:currentColor;border-width:1px;padding-top:clamp(1.75rem, 2.4vw, 2.5rem);padding-right:clamp(1.375rem, 2vw, 2rem);padding-bottom:clamp(1.75rem, 2.4vw, 2.5rem);padding-left:clamp(1.375rem, 2vw, 2rem)"><!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.25vw, 1.1875rem))"}}} -->
<p style="margin-top:0;margin-bottom:0;font-size:var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.25vw, 1.1875rem))">They shipped in six weeks what our last agency had been re-scoping since January.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"style":{"border":{"top":{"color":"currentColor","style":"solid","width":"1px"}},"spacing":{"blockGap":"0.75rem","margin":{"top":"clamp(1.75rem, 2.4vw, 2.5rem)"},"padding":{"top":"clamp(1rem, 1.5vw, 1.375rem)"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group" style="border-top-color:currentColor;border-top-style:solid;border-top-width:1px;margin-top:clamp(1.75rem, 2.4vw, 2.5rem);padding-top:clamp(1rem, 1.5vw, 1.375rem)"><!-- wp:image {"aspectRatio":"1","scale":"cover","sizeSlug":"large","linkDestination":"none","width":"5rem","style":{"spacing":{"margin":{"top":"0","bottom":"0"}}}} -->
<figure class="wp-block-image size-large is-resized" style="margin-top:0;margin-bottom:0"><img src="<?php echo esc_url( pattern_paste_free_image_url( 'portrait-18-head.webp' ) ); ?>" alt="Head and shoulders of a woman in their 40s with long straight dark hair resting behind the shoulders, wearing a navy sweater, against a warm grey background." style="aspect-ratio:1;object-fit:cover;width:5rem"/></figure>
<!-- /wp:image -->

<!-- wp:group {"style":{"spacing":{"blockGap":"0.3rem"}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"clamp(0.9375rem, 1vw, 1rem)","lineHeight":"1.3","letterSpacing":"0.12em","textTransform":"uppercase","fontStyle":"normal","fontWeight":"600"},"color":{"text":"var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"}}} -->
<p class="has-text-color" style="color:var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));margin-top:0;margin-bottom:0;font-size:clamp(0.9375rem, 1vw, 1rem);font-style:normal;font-weight:600;letter-spacing:0.12em;line-height:1.3;text-transform:uppercase">Priya Raghunathan</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"spacing":{"margin":{"bottom":"0"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(0.9375rem, 1vw, 1rem))"}}} -->
<p style="margin-bottom:0;font-size:var(--wp--preset--font-size--medium, clamp(0.9375rem, 1vw, 1rem))">Head of digital, Meridian Rail</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"bottom"} -->
<div class="wp-block-column is-vertically-aligned-bottom"><!-- wp:group {"style":{"border":{"width":"1px","color":"currentColor"},"spacing":{"padding":{"top":"clamp(1.75rem, 2.4vw, 2.5rem)","bottom":"clamp(1.75rem, 2.4vw, 2.5rem)","left":"clamp(1.375rem, 2vw, 2rem)","right":"clamp(1.375rem, 2vw, 2rem)"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group has-border-color" style="border-color:currentColor;border-width:1px;padding-top:clamp(1.75rem, 2.4vw, 2.5rem);padding-right:clamp(1.375rem, 2vw, 2rem);padding-bottom:clamp(1.75rem, 2.4vw, 2.5rem);padding-left:clamp(1.375rem, 2vw, 2rem)"><!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.25vw, 1.1875rem))"}}} -->
<p style="margin-top:0;margin-bottom:0;font-size:var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.25vw, 1.1875rem))">The handover was the part I dreaded and it turned out to be the easy bit. Every page is built from the same set of sections, our editor learned them in an afternoon, and nobody has filed a ticket asking how to add a row since. That is the whole review.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"style":{"border":{"top":{"color":"currentColor","style":"solid","width":"1px"}},"spacing":{"blockGap":"0.75rem","margin":{"top":"clamp(1.75rem, 2.4vw, 2.5rem)"},"padding":{"top":"clamp(1rem, 1.5vw, 1.375rem)"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group" style="border-top-color:currentColor;border-top-style:solid;border-top-width:1px;margin-top:clamp(1.75rem, 2.4vw, 2.5rem);padding-top:clamp(1rem, 1.5vw, 1.375rem)"><!-- wp:image {"aspectRatio":"1","scale":"cover","sizeSlug":"large","linkDestination":"none","width":"5rem","style":{"spacing":{"margin":{"top":"0","bottom":"0"}}}} -->
<figure class="wp-block-image size-large is-resized" style="margin-top:0;margin-bottom:0"><img src="<?php echo esc_url( pattern_paste_free_image_url( 'portrait-16-head.webp' ) ); ?>" alt="Head and shoulders of a man in their 50s with receding short salt-and-pepper hair, wearing an olive shirt, against a warm grey background." style="aspect-ratio:1;object-fit:cover;width:5rem"/></figure>
<!-- /wp:image -->

<!-- wp:group {"style":{"spacing":{"blockGap":"0.3rem"}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"clamp(0.9375rem, 1vw, 1rem)","lineHeight":"1.3","letterSpacing":"0.12em","textTransform":"uppercase","fontStyle":"normal","fontWeight":"600"},"color":{"text":"var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"}}} -->
<p class="has-text-color" style="color:var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));margin-top:0;margin-bottom:0;font-size:clamp(0.9375rem, 1vw, 1rem);font-style:normal;font-weight:600;letter-spacing:0.12em;line-height:1.3;text-transform:uppercase">Tobias Lindqvist</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"spacing":{"margin":{"bottom":"0"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(0.9375rem, 1vw, 1rem))"}}} -->
<p style="margin-bottom:0;font-size:var(--wp--preset--font-size--medium, clamp(0.9375rem, 1vw, 1rem))">Founder, Fold and Fettle</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"bottom"} -->
<div class="wp-block-column is-vertically-aligned-bottom"><!-- wp:group {"style":{"border":{"width":"1px","color":"currentColor"},"spacing":{"padding":{"top":"clamp(1.75rem, 2.4vw, 2.5rem)","bottom":"clamp(1.75rem, 2.4vw, 2.5rem)","left":"clamp(1.375rem, 2vw, 2rem)","right":"clamp(1.375rem, 2vw, 2rem)"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group has-border-color" style="border-color:currentColor;border-width:1px;padding-top:clamp(1.75rem, 2.4vw, 2.5rem);padding-right:clamp(1.375rem, 2vw, 2rem);padding-bottom:clamp(1.75rem, 2.4vw, 2.5rem);padding-left:clamp(1.375rem, 2vw, 2rem)"><!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.25vw, 1.1875rem))"}}} -->
<p style="margin-top:0;margin-bottom:0;font-size:var(--wp--preset--font-size--medium, clamp(1.0625rem, 1.25vw, 1.1875rem))">Our traffic did not change much. What changed is that people finish reading, and the enquiries that arrive already know what they want to spend.</p>
<!-- /wp:paragraph -->

<!-- wp:group {"style":{"border":{"top":{"color":"currentColor","style":"solid","width":"1px"}},"spacing":{"blockGap":"0.75rem","margin":{"top":"clamp(1.75rem, 2.4vw, 2.5rem)"},"padding":{"top":"clamp(1rem, 1.5vw, 1.375rem)"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group" style="border-top-color:currentColor;border-top-style:solid;border-top-width:1px;margin-top:clamp(1.75rem, 2.4vw, 2.5rem);padding-top:clamp(1rem, 1.5vw, 1.375rem)"><!-- wp:image {"aspectRatio":"1","scale":"cover","sizeSlug":"large","linkDestination":"none","width":"5rem","style":{"spacing":{"margin":{"top":"0","bottom":"0"}}}} -->
<figure class="wp-block-image size-large is-resized" style="margin-top:0;margin-bottom:0"><img src="<?php echo esc_url( pattern_paste_free_image_url( 'portrait-08-head.webp' ) ); ?>" alt="Head and shoulders of a man in their 40s with shaved head, wearing an olive shirt, against a warm grey background." style="aspect-ratio:1;object-fit:cover;width:5rem"/></figure>
<!-- /wp:image -->

<!-- wp:group {"style":{"spacing":{"blockGap":"0.3rem"}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"style":{"spacing":{"margin":{"top":"0","bottom":"0"}},"typography":{"fontSize":"clamp(0.9375rem, 1vw, 1rem)","lineHeight":"1.3","letterSpacing":"0.12em","textTransform":"uppercase","fontStyle":"normal","fontWeight":"600"},"color":{"text":"var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"}}} -->
<p class="has-text-color" style="color:var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));margin-top:0;margin-bottom:0;font-size:clamp(0.9375rem, 1vw, 1rem);font-style:normal;font-weight:600;letter-spacing:0.12em;line-height:1.3;text-transform:uppercase">Nnamdi Okonkwo</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"spacing":{"margin":{"bottom":"0"}},"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(0.9375rem, 1vw, 1rem))"}}} -->
<p style="margin-bottom:0;font-size:var(--wp--preset--font-size--medium, clamp(0.9375rem, 1vw, 1rem))">Marketing lead, Harbour Six</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->
