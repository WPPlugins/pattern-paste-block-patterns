<?php
/**
 * Title: Author profile: compact row
 * Slug: patternpaste/article-author-row
 * Categories: text, patternpaste-core
 * Keywords: article, blog, post content, Author bios, Guest contributor profiles
 * Description: An author sign-off with a small portrait, name, area of expertise and a realistic two-paragraph biography. The portrait anchors the horizontal layout and stays compact when the content stacks on a phone. Core blocks only, with editable sample content and no plugin required. Inherits your theme’s colours and typeface.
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
<!-- wp:group {"align":"full","style":{"color":{"text":"var(--wp--preset--color--contrast, var(--wp--preset--color--black))","background":"var(--wp--preset--color--base, var(--wp--preset--color--white))"},"spacing":{"blockGap":"var:preset|spacing|50","padding":{"top":"var:preset|spacing|40","bottom":"var:preset|spacing|40","left":"clamp(1rem, 3vw, 2rem)","right":"clamp(1rem, 3vw, 2rem)"}},"elements":{"heading":{"color":{"text":"currentColor"}},"link":{"color":{"text":"currentColor"}}}},"layout":{"type":"constrained","contentSize":"48rem"}} -->
<div class="wp-block-group alignfull has-text-color has-background has-link-color" style="color:var(--wp--preset--color--contrast, var(--wp--preset--color--black));background-color:var(--wp--preset--color--base, var(--wp--preset--color--white));padding-top:var(--wp--preset--spacing--40);padding-bottom:var(--wp--preset--spacing--40);padding-left:clamp(1rem, 3vw, 2rem);padding-right:clamp(1rem, 3vw, 2rem)"><!-- wp:group {"style":{"border":{"top":{"color":"currentColor","style":"solid","width":"1px"}},"spacing":{"blockGap":"var:preset|spacing|40","padding":{"top":"var:preset|spacing|40"}}},"layout":{"type":"default"}} -->
<div class="wp-block-group" style="border-top-color:currentColor;border-top-style:solid;border-top-width:1px;padding-top:var(--wp--preset--spacing--40)"><!-- wp:columns {"style":{"spacing":{"blockGap":"var:preset|spacing|50"}}} -->
<div class="wp-block-columns"><!-- wp:column {"style":{"spacing":{"blockGap":"var:preset|spacing|40"}},"width":"18%"} -->
<div class="wp-block-column" style="flex-basis:18%"><!-- wp:image {"aspectRatio":"1","scale":"cover","sizeSlug":"large","linkDestination":"none","width":"7rem"} -->
<figure class="wp-block-image size-large is-resized"><img src="<?php echo esc_url( pattern_paste_free_image_url( 'portrait-01-head.webp' ) ); ?>" alt="Head and shoulders of a woman in their 20s with short natural coily hair, wearing a charcoal shirt, against a warm grey background." style="aspect-ratio:1;object-fit:cover;width:7rem"/></figure>
<!-- /wp:image --></div>
<!-- /wp:column -->

<!-- wp:column {"style":{"spacing":{"blockGap":"var:preset|spacing|40"}},"width":"82%"} -->
<div class="wp-block-column" style="flex-basis:82%"><!-- wp:paragraph {"style":{"color":{"text":"var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))"},"typography":{"fontSize":"clamp(0.9375rem, 1.2vw, 1rem)","lineHeight":"1.6","textTransform":"uppercase","letterSpacing":"0.08em"}}} -->
<p class="has-text-color" style="color:var(--wp--preset--color--role-label, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));font-size:clamp(0.9375rem, 1.2vw, 1rem);line-height:1.6;text-transform:uppercase;letter-spacing:0.08em">Written by</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":3,"style":{"typography":{"fontSize":"var(--wp--preset--font-size--large, clamp(1.25rem, 2vw, 1.5rem))"}}} -->
<h3 class="wp-block-heading" style="font-size:var(--wp--preset--font-size--large, clamp(1.25rem, 2vw, 1.5rem))">Alex Morgan</h3>
<!-- /wp:heading -->

<!-- wp:paragraph {"style":{"typography":{"fontSize":"clamp(0.9375rem, 1.2vw, 1rem)","lineHeight":"1.6"}}} -->
<p style="font-size:clamp(0.9375rem, 1.2vw, 1rem);line-height:1.6">Independent writer · Everyday spaces and thoughtful design</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(1rem, 1.4vw, 1.125rem))","lineHeight":"1.6"}}} -->
<p style="font-size:var(--wp--preset--font-size--medium, clamp(1rem, 1.4vw, 1.125rem));line-height:1.6">Alex Morgan is an independent writer interested in the way ordinary rooms support everyday life. Their articles begin with observation: the chair people always choose, the surface that collects useful things and the small changes that make a familiar space easier to live in.</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"style":{"typography":{"fontSize":"var(--wp--preset--font-size--medium, clamp(1rem, 1.4vw, 1.125rem))","lineHeight":"1.6"}}} -->
<p style="font-size:var(--wp--preset--font-size--medium, clamp(1rem, 1.4vw, 1.125rem));line-height:1.6">For this journal, Alex keeps a notebook of rooms, objects and working habits, then turns those observations into practical essays. They favour thoughtful adjustments, clear explanations and examples readers can try with what they already own. Outside the journal, their work includes interviews with makers and notes from visits to small studios.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons {"style":{"typography":{"fontSize":"clamp(0.9375rem, 1.2vw, 1rem)","lineHeight":"1.4","textDecoration":"underline"},"spacing":{"blockGap":"0"}},"layout":{"type":"flex","justifyContent":"left"}} -->
<div class="wp-block-buttons" style="font-size:clamp(0.9375rem, 1.2vw, 1rem);line-height:1.4;text-decoration:underline"><!-- wp:button {"style":{"color":{"text":"var(--wp--preset--color--role-link, var(--wp--preset--color--contrast, var(--wp--preset--color--black)))","background":"transparent"},"border":{"width":"0px","style":"none"},"spacing":{"padding":{"top":"0.875rem","right":"0px","bottom":"0.875rem","left":"0px"}}}} -->
<div class="wp-block-button"><a class="wp-block-button__link has-text-color has-background wp-element-button" href="/about/" style="border-width:0px;border-style:none;color:var(--wp--preset--color--role-link, var(--wp--preset--color--contrast, var(--wp--preset--color--black)));background-color:transparent;padding-top:0.875rem;padding-right:0px;padding-bottom:0.875rem;padding-left:0px">More about Alex</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
